import { useState } from "react";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormMessage,} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Loader from "@/components/shared/Loader";
import { SignupValidation } from "@/lib/validation";
import { useToast } from "@/hooks/use-toast";
import { Buffer } from 'buffer'; 

interface UserData {
  id: string;
  username: string;
  email: string;
  password: string;
}

const BACKEND_URL = "http://127.0.0.1:9383";

const SignupForm = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isDiscordConnected, setIsDiscordConnected] = useState(false);
  const [isDiscordLoading, setIsDiscordLoading] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);

  const form = useForm<z.infer<typeof SignupValidation>>({
    resolver: zodResolver(SignupValidation),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Encrypt data using XOR encryption with the key
  const encryptBody = (data: Record<string, any>, key: string): string => {
    const jsonString = JSON.stringify(data);
    const keyBuffer = Buffer.from(key, 'utf-8');
    const dataBuffer = Buffer.from(jsonString, 'utf-8');

    const encrypted = dataBuffer.map((byte, index) => byte ^ keyBuffer[index % keyBuffer.length]);
    return Buffer.from(encrypted).toString('hex');
  };

  // Handle the signup process
  const handleSignup = async (user: z.infer<typeof SignupValidation>) => {
    if (!userData) {
      toast({ title: "Please connect Discord first", className: "bg-red" });
      return;
    }

    setIsLoading(true);
    try {
      const requestBody = {
        email: user.email,
        password: user.password,
        discord_id: userData.id,
        user_data: userData,
      };
      
      const encryptedBody = encryptBody(requestBody, "C:/Program Files (x86)/EliteOptimizer");
      
      const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ encryptedPayload: encryptedBody }),
      });

      const result = await response.json();
      
      if (result.shxguwtksjxwf !== "248fj38593**!k") {
        handleError(result);
        return;
      }

      form.reset();
      navigate("/sign-in");

      toast({
        title: "Signup Successful",
        description: "You have successfully signed up!",
      });
    } catch (error) {
      toast({ title: "Network error. Please try again later.", className: "bg-red" });
      console.error("Signup error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Discord connection
  const connectDiscord = async () => {
    setIsDiscordLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/auth_discord`, {
        method: 'POST',
        body: JSON.stringify({}),
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();

      if (response.ok) {
        setUserData(data);
        toast({ title: `🔗 Successfully Connected Discord: ${data.global_name}` });
        setIsDiscordConnected(true);
      } else {
        toast({ title: `❌ Discord Connection Failed: ${data.message}`, className: "bg-red" });
      }
    } catch (error) {
      toast({ title: `❌ An error occurred: ${error.message}`, className: "bg-red" });
    } finally {
      setIsDiscordLoading(false);
    }
  };

  // Handle different error cases
  const handleError = (result: any) => {
    const { wedef, message, user } = result;

    if (wedef === "9284830304838") {
      toast({ title: "ⓘ User with email already exists!", className: "bg-red" });
    } else if (wedef === "263389279499384") {
      toast({
        title: `ⓘ An existing account, ${user} is already connected to this Discord account`,
        className: "bg-red",
      });
    } else {
      toast({ title: `❌ ${message}`, className: "bg-red" });
    }
  };


  return (
    <Form {...form}>
      <div className="sm:w-420 bg-primary/30 backdrop-blur-lg shadow-lg p-5 rounded-xl flex-center flex-col border border-white/20">
        <div className="flex items-center space-x-3">
          <img src="/assets/icons/logos/logo.png" alt="logo" className="h-6 w-6" />
          <span className="text-lg font-lmao font-extrabold">ELITE</span>
        </div>
        <h2 className="h3-bold md:h2-bold pt-5 sm:pt-12">Create a new account</h2>
        <p className="text-light-3 small-medium md:base-regular mt-2">To use Elite, please enter your details</p>

        <form
          onSubmit={form.handleSubmit(handleSignup)}
          className="flex-col gap-5 w-full mt-6"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl className="mb-6">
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
                    type={"password"}
                    placeholder="Password"
                    className="shad-input"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex items-center gap-2 w-full mt-6">
            <div className="flex-grow border-t border-white/20"></div>
            <span className="text-sm text-light-3">Required</span>
            <div className="flex-grow border-t border-white/20"></div>
          </div>

          <Button
            type="button"
            onClick={connectDiscord}
            className="shad-button_discord flex w-full items-center gap-2 mt-4"
            disabled={isDiscordLoading || isDiscordConnected}
          >
            {isDiscordLoading ? (
              <Loader />
            ) : (
              <img src="/assets/icons/Discord.png" alt="Discord" className="h-5 w-6" />
            )}
            {isDiscordConnected ? "Connected" : "Connect with Discord"}
          </Button>

          <FormControl className="mt-6 w-full">
            <Button
              type="submit"
              className="shad-button_primary"
              disabled={!isDiscordConnected || isLoading}
            >
              {isLoading ? (
                <div className="flex-center gap-2">
                  <Loader /> Loading...
                </div>
              ) : (
                "Sign up"
              )}
            </Button>
          </FormControl>

          <p className="text-small-regular text-light-2 text-center mt-8">
            Already have an account?
            <Link to="/sign-in" className="text-accent text-small-semibold ml-1">
              Login
            </Link>
          </p>
        </form>
      </div>
    </Form>
  );
};

export default SignupForm;
