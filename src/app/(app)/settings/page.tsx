"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"

const BUSINESS_INFO_KEY = "businessInfo"

export default function SettingsPage() {
  const { toast } = useToast()
  const [companyName, setCompanyName] = React.useState("Karnataka Bus Body Builders")
  const [gstin, setGstin] = React.useState("29AABCU9567R1Z5")
  const [address, setAddress] = React.useState("")
  const [logo, setLogo] = React.useState<string | null>(null)

  React.useEffect(() => {
    const storedInfo = localStorage.getItem(BUSINESS_INFO_KEY)
    if (storedInfo) {
      try {
        const info = JSON.parse(storedInfo)
        setCompanyName(info.companyName || "Karnataka Bus Body Builders")
        setGstin(info.gstin || "29AABCU9567R1Z5")
        setAddress(info.address || "")
        setLogo(info.logo || null)
      } catch (error) {
        console.error("Failed to parse business info from localStorage", error)
      }
    }
  }, [])

  const handleSaveChanges = () => {
    const businessInfo = {
      companyName,
      gstin,
      address,
      logo,
    }
    localStorage.setItem(BUSINESS_INFO_KEY, JSON.stringify(businessInfo))
    toast({
      title: "Settings Saved",
      description: "Your business information has been updated.",
    })
    window.location.reload();
  }
  
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Business Information</CardTitle>
          <CardDescription>
            Update your company details and logo.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              placeholder="Karnataka Bus Body Builders"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="gstin">GSTIN</Label>
            <Input
              id="gstin"
              placeholder="29AABCU9567R1Z5"
              value={gstin}
              onChange={(e) => setGstin(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              placeholder="123, Industrial Area, Bengaluru, Karnataka"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="logo">Company Logo</Label>
            <Input id="logo" type="file" onChange={handleLogoChange} accept="image/*"/>
             {logo && <img src={logo} alt="logo preview" className="mt-2 h-20 w-auto" />}
          </div>
          <Button onClick={handleSaveChanges}>Save Changes</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Branch Management</CardTitle>
          <CardDescription>Manage your workshop branches.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center text-center py-12">
          <p className="text-muted-foreground mb-4">
            No branches configured.
          </p>
          <Button variant="outline">Add New Branch</Button>
        </CardContent>
      </Card>
    </div>
  )
}
