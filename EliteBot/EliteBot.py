import discord
from discord.ext import commands
from discord import app_commands
from pymongo import MongoClient
import random
import string
import datetime
import asyncio


# Define intents
intents = discord.Intents.default()
intents.messages = True
intents.guilds = True
intents.message_content = True

# Initialize the bot with intents
bot = commands.Bot(command_prefix="!", intents=intents)

# MongoDB connection setup
uri = "mongodb+srv://solarinmofope:Mynewpassword4321@atlascluster.vg1w1va.mongodb.net/?retryWrites=true&w=majority&appName=AtlasCluster"
client = MongoClient(uri)
db = client['Elite']
keys_collection = db['GG']
logs_collection = db['mod_logs']
users_collection = db['Users']


MOD_ROLE_ID = 1219488052372570173  # Replace with actual Mod role ID
LICENSE_KEY_LENGTH = 35  # License key length

def generate_license_key(key_type):
    prefix = "SERVERBOOSTER-" if key_type == "ServerBooster" else "ELITE-"
    key_body = ''.join(random.choices(string.ascii_uppercase + string.digits, k=LICENSE_KEY_LENGTH - len(prefix)))
    return prefix + key_body

LOG_CHANNEL_ID = 1307144479907647591
SERVER_ID = 1205740491845668874       

async def log_action(bot, action, user, details):
    """Logs an action in the log channel."""
    guild = bot.get_guild(SERVER_ID)
    log_channel = guild.get_channel(LOG_CHANNEL_ID)
    if log_channel:
        embed = discord.Embed(title="Action Log", color=discord.Color.blue())
        embed.add_field(name="Action", value=action, inline=False)
        embed.add_field(name="Performed By", value=f"{user.mention} ({user.id})", inline=True)
        embed.add_field(name="Details", value=details, inline=False)
        embed.add_field(name="Timestamp", value=datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC'), inline=False)
        await log_channel.send(embed=embed)
    else:
        print(f"Log channel with ID {LOG_CHANNEL_ID} not found.")

@bot.event
async def on_ready():
    print(f"Logged in as {bot.user}")
    try:
        await bot.tree.sync()
        print("Command tree synced successfully.")
        bot.loop.create_task(check_pending_requests())  # Start background task
    except Exception as e:
        print(f"Failed to sync commands: {e}")



GUILD_ID = 1205740491845668874  
pending_collection = db["Pending"]
license_collection = db["2XD"]

class HWIDResetView(discord.ui.View):
    def __init__(self, license_key):
        super().__init__()
        self.license_key = license_key

    @discord.ui.button(label="Approve", style=discord.ButtonStyle.success)
    async def approve_callback(self, interaction: discord.Interaction, button: discord.ui.Button):
        # Reset Hwid
        license_collection.update_one(
            {"license_key": self.license_key},
            {"$unset": {"used": "", "uuid": ""}}
        )

        users_collection.update_one(
            {"license_key": self.license_key},
            {
                "$unset": {"used": "", "uuid": ""},
                "$set": {"status": "Free"}
            }
        )

        # finishing touches
        pending_collection.delete_one({"license_key": self.license_key})  # Delete pending request
        users_collection.update_one(
            {"license_key": self.license_key}, 
            {"$set": {"request_status": f"approved by {interaction.user.name}"}}
        )
        users_collection.update_one(
            {"license_key": self.license_key}, 
            {"$push": {"logs": f"HWID reset approved by {interaction.user.name}"}}
        )
        await interaction.response.send_message("HWID reset approved.")

    @discord.ui.button(label="Deny", style=discord.ButtonStyle.danger)
    async def deny_callback(self, interaction: discord.Interaction, button: discord.ui.Button):
        pending_collection.delete_one({"license_key": self.license_key})  # Delete pending request
        users_collection.update_one(
            {"license_key": self.license_key}, 
            {"$set": {"request_status": f"denied by {interaction.user.name}"}}
        )
        users_collection.update_one(
            {"license_key": self.license_key}, 
            {"$push": {"logs": f"HWID reset denied by {interaction.user.name}"}}
        )   
        await interaction.response.send_message("HWID reset denied.")
        
async def send_discord_request(key_user, description, license_key, new_info):
    guild = bot.get_guild(GUILD_ID)
    category = discord.utils.get(guild.categories, name="HWID Reset Requests")

    if not category:
        category = await guild.create_category("HWID Reset Requests")

    userdata = key_user.get("user_data", {})
    channel_name = f"reset-{userdata.get('username', 'unknown')}"
    existing_channel = discord.utils.get(guild.text_channels, name=channel_name)

    if not existing_channel:
        overwrites = {
            guild.default_role: discord.PermissionOverwrite(read_messages=False),
            guild.get_role(MOD_ROLE_ID): discord.PermissionOverwrite(read_messages=True, send_messages=True),
        }
        channel = await guild.create_text_channel(channel_name, category=category, overwrites=overwrites)
    else:
        channel = existing_channel
        
    discord_id = key_user.get("discord_id") 
    formatted_discord_id = f"<@{discord_id}>"

    embed = discord.Embed(title="HWID Reset Request", color=discord.Color.blue())
    embed.add_field(name="Global UserName", value=userdata.get("global_name", "N/A"), inline=False)
    embed.add_field(name="Email", value=userdata.get("elite_email", "N/A"), inline=False)
    embed.add_field(name="Discord", value=formatted_discord_id, inline=False)
    embed.add_field(name="Registered Info", value=key_user.get("pc_info", "N/A"), inline=False)
    embed.add_field(name="Requested (new) Info", value=new_info, inline=False)
    embed.add_field(name="License Key", value=key_user.get("license_key", "N/A"), inline=False)
    embed.add_field(name="Reason", value=description, inline=False)

    view = HWIDResetView(license_key)
    await channel.send(embed=embed, view=view)


# ------------------- Background Task to Check Pending Requests -------------------

async def check_pending_requests():
    while True:
        cursor = pending_collection.find({"Processed": False})  # Fetch all pending requests
        pending_requests = cursor.to_list(length=None)  # Convert cursor to list synchronously
        
        for request in pending_requests:  # Iterate synchronously
            key_user = request.get("key_user", {})
            description = request.get("description", "No description provided")
            license_key = request.get("license_key")
            new_info = request.get("new_info", {})

            if key_user and license_key:
                await send_discord_request(key_user, description, license_key, new_info)
                pending_collection.update_one(  # Remove `await` here
                    {"_id": request["_id"]}, {"$set": {"Processed": True}}
                )

        await asyncio.sleep(10)  # Sleep between checks
        
# Restrict command to users with MOD_ROLE_ID
def mod_only():
    async def predicate(interaction: discord.Interaction) -> bool:
        user = interaction.user
        mod_role = discord.utils.get(user.roles, id=MOD_ROLE_ID)
        return mod_role is not None
    return app_commands.check(predicate)

@bot.tree.command(name="create_key", description="Create a new license key")
@mod_only()
async def create_key(interaction: discord.Interaction, key_type: str, email: str, customer: discord.Member):
    if key_type not in ["ServerBooster", "Premium"]:
        await interaction.response.send_message("Invalid key type. Choose 'ServerBooster' or 'Premium'.", ephemeral=True)
        return

    license_key = generate_license_key(key_type)
    key_data = {
        'license_key': license_key,
        'customer_name': email,
        'discord_username': customer.display_name,
        'user_id': customer.id,
        'hwid': None,
        'pc_info': None,
        'used': False,  
        'ban_user': False
    }
    keys_collection.insert_one(key_data)
    # Log the action in the log channel
    details = f"License Key: `{license_key}`\nKey Type: `{key_type}`\nCustomer Email: `{email}`\nCustomer Discord: {customer.mention}"
    await log_action(bot, "License Key Created", interaction.user, details)

    await interaction.response.send_message(f"License key {license_key} created for {customer.mention}.")

@bot.tree.command(name="delete_key", description="Delete a license key")
@mod_only()
async def delete_key(interaction: discord.Interaction, license_key: str):
    # Find the key first to log relevant information
    key_data = keys_collection.find_one({'license_key': license_key})
    
    if key_data:
        # Prepare details for logging
        email = key_data.get('customer_name', 'N/A')
        discord_id = key_data.get('user_id')
        discord_user = f"<@{discord_id}>" if discord_id else "Unknown"

        # Log the action before deleting
        details = f"License Key: `{license_key}`\nEmail: `{email}`\nDiscord User: {discord_user}"
        await log_action(bot, "License Key Deleted", interaction.user, details)
        
        # Delete the key
        result = keys_collection.delete_one({'license_key': license_key})
        if result.deleted_count > 0:
            await interaction.response.send_message(f"License Key `{license_key}` has been deleted.")
        else:
            await interaction.response.send_message("Failed to delete the license key.")
    else:
        await interaction.response.send_message("License Key not found.")

@bot.tree.command(name="ban_user", description="Ban a user associated with a license key")
@mod_only()
async def ban_user(interaction: discord.Interaction, license_key: str):
    # Retrieve the license key data to get the email and user ID
    license_data = keys_collection.find_one({'license_key': license_key})
    
    if license_data:
        email = license_data.get('customer_name', 'N/A')
        discord_user_id = license_data.get('user_id')
        
        # Attempt to mention the Discord user if the ID is present
        discord_user = await bot.fetch_user(discord_user_id) if discord_user_id else None
        mention = discord_user.mention if discord_user else "User not found"
        
        # Log the action with email and Discord mention
        details = f"Email: `{email}`\nDiscord User: {mention}\nAction: Ban"
        result = keys_collection.update_one({'license_key': license_key}, {'$set': {'ban_user': True}})
        
        if result.matched_count > 0:
            await log_action(bot, "User Banned", interaction.user, details)
            await interaction.response.send_message(f"User associated with `{license_key}` has been banned.")
        else:
            await interaction.response.send_message("License Key not found.")
    else:
        await interaction.response.send_message("License Key not found.", ephemeral=True)

@bot.tree.command(name="unban_user", description="Unban a user associated with a license key")
@mod_only()
async def unban_user(interaction: discord.Interaction, license_key: str):
    # Retrieve the license key data to get the email and user ID
    license_data = keys_collection.find_one({'license_key': license_key})
    
    if license_data:
        email = license_data.get('customer_name', 'N/A')
        discord_user_id = license_data.get('user_id')
        
        # Attempt to mention the Discord user if the ID is present
        discord_user = await bot.fetch_user(discord_user_id) if discord_user_id else None
        mention = discord_user.mention if discord_user else "User not found"
        
        # Log the action with email and Discord mention
        details = f"Email: `{email}`\nDiscord User: {mention}\nAction: Unban"
        result = keys_collection.update_one({'license_key': license_key}, {'$set': {'ban_user': False}})
        
        if result.matched_count > 0:
            await log_action(bot, "User Unbanned", interaction.user, details)
            await interaction.response.send_message(f"User associated with `{license_key}` has been unbanned.")
        else:
            await interaction.response.send_message("License Key not found.")
    else:
        await interaction.response.send_message("License Key not found.", ephemeral=True)
        
@bot.tree.command(name="reset_hwid", description="Reset the HWID for a given license key.")
@mod_only()
async def reset_hwid(interaction: discord.Interaction, license_key: str):
    # Check if the license key is a ServerBooster key
    details = f"License Key: `{license_key}`\n"

    if license_key.startswith("SERVERBOOSTER"):
        # Delete the specified arrays from the collection
        random_premium_widgets_deleted = keys_collection.delete_one({'license_key': license_key, 'field': 'random_premium_widgets'})
        random_premium_widgets_processor_deleted = keys_collection.delete_one({'license_key': license_key, 'field': 'random_premium_widgets_processor'})

        # Append deletion results to the details log
        details += (
            f"Deleted `Premium Unlocked tweaks`: {random_premium_widgets_deleted.deleted_count > 0}\n"
            f"Deleted `Processor Premium Unlocked tweaks`: {random_premium_widgets_processor_deleted.deleted_count > 0}\n"
        )
    else:
        details += "Key is not a ServerBooster key. No arrays deleted.\n"

    # Fields to reset
    reset_fields = {
        'hwid': None,         # Clear HWID
        'discord_username': None,  # Clear Discord username
        'pc_info': {},        # Reset PC info to an empty object
        'user_id': None,      # Clear user ID
        'used': False         # Set used to False
    }

    # Perform the reset operation
    result = keys_collection.update_one({'license_key': license_key}, {'$set': reset_fields})

    if result.matched_count > 0:
        await interaction.response.send_message(f"HWID and related data reset for key: `{license_key}`.")
        await log_action(bot, "HWID Reset", interaction.user, details)
    else:
        await interaction.response.send_message("License Key not found.", ephemeral=True)

@bot.tree.command(name="show_key", description="Show a license key associated with a specific user")
@mod_only()
async def show_key(interaction: discord.Interaction, customer: discord.Member):
    license_data = keys_collection.find_one({'user_id': customer.id})
    if license_data:
        embed = discord.Embed(title="License Key Information", color=discord.Color.blue())
        embed.add_field(name="License Key", value=license_data['license_key'], inline=False)
        embed.add_field(name="Customer", value=license_data['customer_name'], inline=True)
        embed.add_field(name="Discord Username", value=license_data['discord_username'], inline=True)
        embed.add_field(name="Email", value=license_data.get('customer_name', 'N/A'), inline=True)
        embed.add_field(name="Used", value=str(license_data['used']), inline=True)
        embed.add_field(name="Banned", value=str(license_data['ban_user']), inline=True)
        await interaction.response.send_message(embed=embed)
    else:
        await interaction.response.send_message(f"No license key found for {customer.mention}.")

bot.run("MTI1MjI1ODIxOTI0NjYxNjY2MA.GyarJu.NEfGo7Zl6DDJDpMuTng-Pa-JU9Xq9Tx9rTWvZU")