import { useState } from "react";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Loader from "@/components/shared/Loader";
import { SignupValidation as SigninValidation } from "@/lib/validation";
import { useToast } from "@/hooks/use-toast";
import { Buffer } from "buffer";
import { ToastAction } from "@/components/ui/toast";

interface UserData {
  email: string;
  password: string;
}
const SigninForm = () => {
  const BACKEND_URL = "http://127.0.0.1:9383";
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isDiscordLoading, setIsDiscordLoading] = useState(false);
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof SigninValidation>>({
    resolver: zodResolver(SigninValidation),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const encryptBody = (data: Record<string, any>, key: string): string => {
    const jsonString = JSON.stringify(data);
    const keyBuffer = Buffer.from(key, "utf-8");
    const dataBuffer = Buffer.from(jsonString, "utf-8");

    const encrypted = dataBuffer.map(
      (byte, index) => byte ^ keyBuffer[index % keyBuffer.length]
    );
    return Buffer.from(encrypted).toString("hex");
  };

  const handleSignin = async (user: z.infer<typeof SigninValidation>) => {
    try {
      setIsLoading(true);


      const requestBody = {
        email: user.email,
        password: user.password,
      };

      const encryptedBody = encryptBody(requestBody, "C:/Program Files (x86)/EliteOptimizer");

      const response = await fetch(BACKEND_URL + "/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ encryptedPayload: encryptedBody }),
      });

      const result = await response.json();

      if (result.shxguwtksjxwf !== "248fj38593**!k") {
        if (result.wedef === "2748837459573843333333") {
          toast({
            title: "Account Doesn't Exist",
            description: "This account does not exist.",
            action: (
              <ToastAction
                altText="Signup"
                onClick={() => navigate("/sign-up")}
              >
                Sign Up
              </ToastAction>
            ),
          });
        } else if (result.wedef === "2222222222222222222") {
          toast({
            title: "Incorrect Password",
            description:
              "Incorrect password. Try again or sign in with Discord.",
          });
        } else {
          toast({ title: `Error: ${result.message}`, className: "bg-red" });
        }
        return;
      }
      toast({
        title: "Login Successful",
        description: "You have successfully logged in!",
      });
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      form.reset();
      navigate("/dashboard");


    } catch (error) {
      toast({ title: "Network error. Please try again later." });
      console.error("Signin error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const discordSignin = async () => {
    setIsDiscordLoading(true);
  
    try {
      const response = await fetch(BACKEND_URL+"/api/auth/login/discord", {
        method: "POST",
      });
  
      const data = await response.json();  // Parse the response first
  
      if (response.ok) {
        if (data.found === "false") {
          toast({
            title: "Account Doesn't Exist",
            description: "No account found for this Discord account.",
            action: (
              <ToastAction
                altText="Signup"
                onClick={() => navigate("/sign-up")}
              >
                Sign Up
              </ToastAction>
            ),
          });
        } else {
          setUserData(data);
          setIsPopupVisible(true);
        }
      } else {
        toast({
          title: data.error || "Discord Sign-in Failed",
          className: "bg-red",
        });
      }
    } catch (error) {
      toast({ title: "An error occurred", className: "bg-red" });
    } finally {
      setIsDiscordLoading(false);
    }
  };
  

  return (
    <Form {...form}>
      <div className="sm:w-420 bg-primary/30 backdrop-blur-lg shadow-lg p-5 rounded-xl flex-center flex-col border border-white/20">
        <div className="flex items-center space-x-3">
          <img src="/assets/icons/logos/logo.png" alt="logo" className="h-6 w-6" />
          <span className="text-lg font-lmao font-extrabold">ELITE</span>
        </div>
        <h2 className="h3-bold md:h2-bold pt-5 sm:pt-12">Sign in</h2>
        <p className="text-light-3 small-medium md:base-regular mt-2">
          Welcome Back! Please enter your details
        </p>

        <form
          onSubmit={form.handleSubmit(handleSignin)}
          className="flex flex-col gap-5 w-full mt-6"
        > 
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl className="mb-2">
                  <Input
                    type="email"
                    placeholder="Email"
                    className="shad-input"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Password"
                    className="shad-input"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="shad-button_primary w-full">
            {isLoading ? (
              <div className="flex-center gap-2">
                <Loader /> Loading...
              </div>
            ) : (
              "Sign in"
            )}
          </Button>

          <div className="flex items-center gap-2 w-full mt-6">
            <div className="flex-grow border-t border-white/20"></div>
            <span className="text-sm text-light-3">Or</span>
            <div className="flex-grow border-t border-white/20"></div>
          </div>

          <Button
            type="button"
            onClick={discordSignin}
            className="shad-button_discord flex w-full items-center gap-2 mt-4"
            disabled={isDiscordLoading}
          >
            {isDiscordLoading ? <Loader /> : <img src="/assets/icons/Discord.png" alt="Discord" className="h-5 w-6" />}
            Sign in with Discord
          </Button>

          <p className="text-small-regular text-light-2 text-center mt-8">
            Don't have an account?
            <Link to="/sign-up" className="text-accent text-small-semibold ml-1">
              Sign Up
            </Link>
          </p>
        </form>
      </div>

      {isPopupVisible && userData && (
      <div className="fixed inset-0 flex justify-center items-center bg-black/50 z-50 backdrop-blur-sm">
        <div className="bg-primary/100 backdrop-blur-lg border-white/20 border p-6 rounded-lg shadow-xl max-w-sm w-full">
          <h3 className="text-lg font-bold text-white/90">Confirm Account</h3>
          <p className="mt-2 text-white/80">Email: {userData.email}</p>
          <p className="mt-2 text-white/80">
            Password: {showPassword ? userData.password : "********"}
          </p>
          <div className="flex items-center mt-4">
            <input
              type="checkbox"
              id="showPassword"
              className="mr-2"
              checked={showPassword}
              onChange={() => setShowPassword(!showPassword)}
            />
            <label htmlFor="showPassword" className="text-white/70">
              Reveal Password
            </label>
          </div>
          <div className="flex justify-end mt-4">
            <Button
              onClick={async() => {
                setIsPopupVisible(false);
                toast({
                  title: "Login Successful",

                  description: "You have successfully logged in!",
                });
                form.reset();
                await new Promise(resolve => setTimeout(resolve, 1000));
                navigate("/dashboard");
              }}
              className="bg-blue-500 hover:bg-blue-60 text-white shadow-md"
            >
              Confirm
            </Button>
            <Button
              onClick={() => setIsPopupVisible(false)}
              className="shad-button_deny text-white shadow-md ml-2"
            >
              Deny
            </Button>
          </div>
        </div>
      </div>
    )}
    </Form>
  );
};

export default SigninForm;