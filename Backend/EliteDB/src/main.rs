#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")] // Hide console window in release builds
extern crate winapi;
use futures::TryStreamExt;
use actix_web::{post, web, App, HttpServer, Responder, HttpResponse};
use mongodb::{Client, Database, bson::{doc, Document, from_bson, to_bson}, options::{ClientOptions, ResolverConfig}};
use serde::{Deserialize, Serialize};
use std::sync::Arc;
use hex;
use tokio;
use zeroize::Zeroize; // Import zeroize for secure memory erasure
use zeroize_alloc::ZeroizingAllocator;
use std::alloc::System;
use std::process;
use winapi::um::debugapi::IsDebuggerPresent;
use base64::Engine as _;
use base64::engine::general_purpose;

#[global_allocator]
static ALLOC: ZeroizingAllocator<System> = ZeroizingAllocator(System);

fn get_xor_key() -> String {
    let decoded = general_purpose::STANDARD
        .decode("QzovUHJvZ3JhbSBGaWxlcyAoeDg2KS9FbGl0ZU9wdGltaXplcg==")
        .expect("Failed to decode");
    String::from_utf8(decoded).expect("Failed to convert to UTF-8")
}

#[derive(Debug, Deserialize)]
struct Command {
    operation: String,
    database: String,
    params: serde_json::Value,
}

#[derive(Debug, Serialize)]
struct ResponseMessage {
    response: String,
}

/// XOR decryption function
fn xor_decrypt(hex_text: &str, key: &str) -> String {
    let bytes = hex::decode(hex_text).expect("Invalid hex input");
    let decrypted_bytes: Vec<u8> = bytes.iter()
        .enumerate()
        .map(|(i, &byte)| byte ^ key.as_bytes()[i % key.len()])
        .collect();
    String::from_utf8_lossy(&decrypted_bytes).to_string()
}

/// XOR encryption function
fn xor_encrypt(text: &str, key: &str) -> String {
    let encrypted_bytes: Vec<u8> = text.as_bytes()
        .iter()
        .enumerate()
        .map(|(i, &byte)| byte ^ key.as_bytes()[i % key.len()])
        .collect();
    hex::encode(encrypted_bytes)
}

/// Anti-debugging check
fn is_debugger_present() -> bool {
    // Call the Windows API function IsDebuggerPresent
    unsafe { IsDebuggerPresent() != 0 }
}

#[post("/execute")]
async fn execute(mongo_db: web::Data<Arc<Database>>, payload: web::Json<serde_json::Value>) -> impl Responder {
    println!("Received payload: {:?}", payload);

    let encrypted_payload = match payload.get("payload") {
        Some(val) => val.as_str().unwrap_or(""),
        None => return HttpResponse::BadRequest().json("Missing payload"),
    };

    let mut decrypted_command = xor_decrypt(encrypted_payload, &get_xor_key());
    println!("Decrypted command: {}", decrypted_command);

    let command: Command = match serde_json::from_str(&decrypted_command) {
        Ok(cmd) => cmd,
        Err(e) => {
            println!("Failed to parse command: {}", e);
            return HttpResponse::BadRequest().json("Invalid JSON structure");
        },
    };

    // Securely erase the decrypted command from memory
    decrypted_command.zeroize();

    let collection = mongo_db.collection::<Document>(&command.database);

    let response = match command.operation.as_str() {
        "find_one" => {
            let bson = match to_bson(&command.params) {
                Ok(bson) => bson,
                Err(e) => {
                    println!("Failed to convert params to Bson: {}", e);
                    return HttpResponse::BadRequest().json("Invalid filter parameters");
                },
            };
            let filter: Document = match from_bson(bson) {
                Ok(doc) => doc,
                Err(e) => {
                    println!("Failed to convert Bson to Document: {}", e);
                    return HttpResponse::BadRequest().json("Invalid filter parameters");
                },
            };
            println!("Executing find_one with filter: {:?}", filter);
            match collection.find_one(filter, None).await {
                Ok(Some(doc)) => xor_encrypt(&serde_json::to_string(&doc).unwrap(), &get_xor_key()),
                Ok(None) => xor_encrypt("{}", &get_xor_key()),
                Err(e) => {
                    println!("Database error during find_one: {}", e);
                    xor_encrypt("{\"error\": \"Database error\"}", &get_xor_key())
                },
            }
        }
        "find_all" => {
            println!("Executing find_all");
            match collection.find(None, None).await {
                Ok(cursor) => {
                    let mut docs = Vec::new();
                    let mut cursor = cursor;
                    while let Ok(Some(doc)) = cursor.try_next().await {
                        docs.push(doc);
                    }
                    xor_encrypt(&serde_json::to_string(&docs).unwrap(), &get_xor_key())
                }
                Err(e) => {
                    println!("Database error during find_all: {}", e);
                    xor_encrypt("{\"error\": \"Database error\"}", &get_xor_key())
                }
            }
        }
        "insert_one" => {
            let bson = match to_bson(&command.params) {
                Ok(bson) => bson,
                Err(e) => {
                    println!("Failed to convert params to Bson: {}", e);
                    return HttpResponse::BadRequest().json("Invalid insert parameters");
                },
            };
            let doc: Document = match from_bson(bson) {
                Ok(doc) => doc,
                Err(e) => {
                    println!("Failed to convert Bson to Document: {}", e);
                    return HttpResponse::BadRequest().json("Invalid insert parameters");
                },
            };
            println!("Executing insert_one with document: {:?}", doc);
            match collection.insert_one(doc, None).await {
                Ok(inserted) => xor_encrypt(&format!("{{\"inserted_id\": \"{:?}\"}}", inserted.inserted_id), &get_xor_key()),
                Err(e) => {
                    println!("Database error during insert_one: {}", e);
                    xor_encrypt("{\"error\": \"Insert failed\"}", &get_xor_key())
                },
            }
        }
        "update_one" => {
            let filter_bson = match to_bson(&command.params.get("filter").cloned().unwrap_or_default()) {
                Ok(bson) => bson,
                Err(e) => {
                    println!("Failed to convert filter to Bson: {}", e);
                    return HttpResponse::BadRequest().json("Invalid filter parameters");
                },
            };
            let filter: Document = match from_bson(filter_bson) {
                Ok(doc) => doc,
                Err(e) => {
                    println!("Failed to convert filter Bson to Document: {}", e);
                    return HttpResponse::BadRequest().json("Invalid filter parameters");
                },
            };
            let update_bson = match to_bson(&command.params.get("update").cloned().unwrap_or_default()) {
                Ok(bson) => bson,
                Err(e) => {
                    println!("Failed to convert update to Bson: {}", e);
                    return HttpResponse::BadRequest().json("Invalid update parameters");
                },
            };
            let update: Document = match from_bson(update_bson) {
                Ok(doc) => doc,
                Err(e) => {
                    println!("Failed to convert update Bson to Document: {}", e);
                    return HttpResponse::BadRequest().json("Invalid update parameters");
                },
            };
            println!("Executing update_one with filter: {:?} and update: {:?}", filter, update);
            match collection.update_one(filter, update, None).await {
                Ok(result) => xor_encrypt(&format!("{{\"modified_count\": {}}}", result.modified_count), &get_xor_key()),
                Err(e) => {
                    println!("Database error during update_one: {}", e);
                    xor_encrypt("{\"error\": \"Update failed\"}", &get_xor_key())
                },
            }
        }
        "delete_one" => {
            let bson = match to_bson(&command.params) {
                Ok(bson) => bson,
                Err(e) => {
                    println!("Failed to convert params to Bson: {}", e);
                    return HttpResponse::BadRequest().json("Invalid delete parameters");
                },
            };
            let filter: Document = match from_bson(bson) {
                Ok(doc) => doc,
                Err(e) => {
                    println!("Failed to convert Bson to Document: {}", e);
                    return HttpResponse::BadRequest().json("Invalid delete parameters");
                },
            };
            println!("Executing delete_one with filter: {:?}", filter);
            match collection.delete_one(filter, None).await {
                Ok(result) => xor_encrypt(&format!("{{\"deleted_count\": {}}}", result.deleted_count), &get_xor_key()),
                Err(e) => {
                    println!("Database error during delete_one: {}", e);
                    xor_encrypt("{\"error\": \"Delete failed\"}", &get_xor_key())
                },
            }
        }
        _ => {
            println!("Unsupported operation: {}", command.operation);
            xor_encrypt("{\"error\": \"Unsupported operation\"}", &get_xor_key())
        },
    };

    HttpResponse::Ok().json(ResponseMessage { response })
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    // Anti-debugging check
    if is_debugger_present() {
        process::exit(1);
    }

    println!("Starting server...");

    // Encrypted MongoDB URI
    let encrypted_mongo_uri = "2e5541371d0b0559121f567c4643161c4c490a51584440230319115f02091a0c1a191b160134555d34465c5543210c542a081f061f555b0c5d440759225d1e45132e5e1906030e1501106d544a245d501517151f59111b05111653150c4a434c09325104150f20021d1d144f1b15020d5b42354f2e131e001e632a1c1f111652";

    // Decrypt the MongoDB URI
    let mut decrypted_mongo_uri = xor_decrypt(encrypted_mongo_uri, &get_xor_key());

    // Use ClientOptions with a custom DNS resolver to improve connection speed
    let options = ClientOptions::parse_with_resolver_config(&decrypted_mongo_uri, ResolverConfig::cloudflare())
        .await
        .expect("Failed to parse MongoDB URI");

    // Connect to MongoDB asynchronously
    let client = Client::with_options(options).expect("Failed to create MongoDB client");
    let db = client.database("Elite");

    // Securely erase the decrypted MongoDB URI from memory
    decrypted_mongo_uri.zeroize();

    let db_data = Arc::new(db);

    println!("Server running on http://127.0.0.1:7720");

    HttpServer::new(move || {
        App::new()
            .app_data(web::Data::new(db_data.clone()))
            .service(execute)
    })
    .bind("127.0.0.1:7720")?
    .run()
    .await
}