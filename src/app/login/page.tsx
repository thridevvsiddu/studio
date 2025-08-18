"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [logoUrl, setLogoUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    const storedInfo = localStorage.getItem("businessInfo");
    if (storedInfo) {
      try {
        const info = JSON.parse(storedInfo);
        if (info.logo) {
          setLogoUrl(info.logo);
        }
      } catch (error) {
        console.error("Failed to parse business info from localStorage", error);
      }
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      (username.toUpperCase() === "KARNATAKA" && password === "9880053110") ||
      (username.toUpperCase() === "VIVEK" && password === "7090865487")
    ) {
      sessionStorage.setItem("isAuthenticated", "true");
      router.push("/dashboard");
    } else {
      toast({
        title: "Login Failed",
        description: "Invalid username or password.",
        variant: "destructive",
      });
    }
  };

  return (
    <div 
      className="relative flex min-h-screen items-center justify-center bg-background bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: logoUrl ? `url(${logoUrl})` : 'none' }}
    >
       <div className="absolute inset-0 bg-black/50 z-0" />
      <Card className="w-full max-w-sm z-10">
        <form onSubmit={handleLogin}>
          <CardHeader>
            <CardTitle className="text-2xl">Login</CardTitle>
            <CardDescription>
              Enter your credentials to access the application.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="e.g. KARNATAKA or VIVEK"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" type="submit">
              Sign in
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
