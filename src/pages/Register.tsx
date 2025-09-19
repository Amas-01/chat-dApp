import { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { User, Upload, CheckCircle, XCircle, Loader2 } from "lucide-react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { useContractRead, useContractActions, useUserProfile, useNameAvailability, useSuggestedName } from '@/hooks/useContract'
import { useToast } from '@/hooks/use-toast'
import axios from "axios"

const Register = () => {
  const { isConnected, address } = useAccount()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [ipfsHash, setIpfsHash] = useState('')
  const [isUploadingToIPFS, setIsUploadingToIPFS] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  
  const { 
    appSuffix, 
    minLength, 
    maxLength,
    refetchAllUsers 
  } = useContractRead()
  
  const { data: nameAvailable, refetch: refetchNameAvailability } = useNameAvailability(username)
  const { data: nameSuggestion } = useSuggestedName(username)
  const { register, isPending, isConfirmed, hash } = useContractActions()
  const { isRegistered, refetchProfile } = useUserProfile()

  // Handle successful registration
  useEffect(() => {
    if (isConfirmed && hash) {
      toast({
        title: "Registration Successful!",
        description: "Your ENS identity has been created successfully.",
        variant: "default",
      })
      
      // Refetch user profile to update registration status
      setTimeout(() => {
        refetchProfile()
      }, 1000)
      
      // Navigate to chat page after successful registration
      setTimeout(() => {
        navigate('/chat')
      }, 2000)
    }
  }, [isConfirmed, hash, navigate, toast, refetchProfile])

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  // Redirect if not connected or already registered
  if (!isConnected) {
    return <Navigate to="/connect" replace />
  }

  if (isRegistered) {
    return <Navigate to="/chat" replace />
  }

  // Handle username input
  const handleUsernameChange = (value: string) => {
    setUsername(value.toLowerCase().replace(/[^a-z0-9]/g, ''))
    if (value.length >= (minLength || 3)) {
      setTimeout(() => {
        refetchNameAvailability()
      }, 500)
    }
  }

  // Validate file
  const validateFile = (file: File): string | null => {
    const maxSize = 5 * 1024 * 1024 // 5MB
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
    ]

    if (!allowedTypes.includes(file.type)) {
      return "Please upload only image files (JPEG, PNG, GIF, WebP)"
    }

    if (file.size > maxSize) {
      return "File size must be less than 5MB"
    }

    return null
  }

  // Handle image upload to IPFS
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file
    const validationError = validateFile(file)
    if (validationError) {
      toast({
        title: "Upload Error",
        description: validationError,
        variant: "destructive",
      })
      return
    }

    setIsUploadingToIPFS(true)

    try {
      // Create preview URL
      const preview = URL.createObjectURL(file)
      setPreviewUrl(preview)
      setUploadedFile(file)

      // Upload to IPFS via Pinata
      const formData = new FormData()
      formData.append("file", file)

      const response = await axios.post(
        "https://api.pinata.cloud/pinning/pinFileToIPFS",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${import.meta.env.VITE_JWT}`,
          },
        }
      )

      if (response.data?.IpfsHash) {
        setIpfsHash(response.data.IpfsHash)
        toast({
          title: "Image Uploaded Successfully!",
          description: "Your profile image has been uploaded to IPFS.",
          variant: "default",
        })
      } else {
        throw new Error("No IPFS hash received from Pinata")
      }
    } catch (error) {
      console.error('IPFS upload error:', error)
      toast({
        title: "Upload Failed",
        description: "Failed to upload image to IPFS. Please try again.",
        variant: "destructive",
      })
      
      // Clean up on error
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
        setPreviewUrl(null)
      }
      setUploadedFile(null)
    } finally {
      setIsUploadingToIPFS(false)
    }
  }

  // Handle registration
  const handleRegister = async () => {
    if (!username || !ipfsHash) {
      toast({
        title: "Missing Information",
        description: "Please enter both username and upload a profile image.",
        variant: "destructive",
      })
      return
    }

    if (username.length < (minLength || 3) || username.length > (maxLength || 20)) {
      toast({
        title: "Invalid Username",
        description: `Username must be between ${minLength || 3} and ${maxLength || 20} characters.`,
        variant: "destructive",
      })
      return
    }

    if (nameAvailable === false) {
      toast({
        title: "Username Unavailable",
        description: "This username is already taken. Please choose another one.",
        variant: "destructive",
      })
      return
    }

    try {
      const result = await register(username, ipfsHash)
      console.log('Registration result:', result)
    } catch (error) {
      // Error already handled in the hook
    }
  }

  const isUsernameValid = username.length >= (minLength || 3) && username.length <= (maxLength || 20)
  const canRegister = isUsernameValid && nameAvailable && ipfsHash && !isPending && !isUploadingToIPFS

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="px-6 py-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold">AMAS Messenger</h1>
          </Link>
          <Badge variant="secondary">
            Connected: {address?.slice(0, 6)}...{address?.slice(-4)}
          </Badge>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-6 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6 animate-glow">
              <User className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-4xl font-bold mb-4">Create Your Identity</h2>
            <p className="text-lg text-muted-foreground max-w-md mx-auto">
              Register your unique ENS-based username and set up your Web3 profile.
            </p>
          </div>

          <Card className="p-8 shadow-medium">
            <div className="space-y-6">
              {/* Username Input */}
              <div className="space-y-2">
                <Label htmlFor="username">Choose Username</Label>
                <div className="relative">
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => handleUsernameChange(e.target.value)}
                    className="pr-10"
                  />
                  {username && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      {username.length < (minLength || 3) ? (
                        <XCircle className="w-5 h-5 text-destructive" />
                      ) : nameAvailable === undefined ? (
                        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                      ) : nameAvailable ? (
                        <CheckCircle className="w-5 h-5 text-success" />
                      ) : (
                        <XCircle className="w-5 h-5 text-destructive" />
                      )}
                    </div>
                  )}
                </div>
                
                {/* Username feedback */}
                <div className="space-y-1">
                  {username && (
                    <p className="text-sm text-muted-foreground">
                      Your ENS name: <span className="font-mono">{username}{appSuffix || '.eth'}</span>
                    </p>
                  )}
                  
                  {nameSuggestion && username && nameAvailable === false && (
                    <p className="text-sm text-muted-foreground">
                      Suggestion: <span className="font-mono text-primary cursor-pointer hover:underline" onClick={() => setUsername(nameSuggestion.replace(appSuffix || '.eth', ''))}>{nameSuggestion}</span>
                    </p>
                  )}
                  
                  <div className="flex items-center gap-2 text-xs">
                    <span className={username.length >= (minLength || 3) ? 'text-success' : 'text-muted-foreground'}>
                      Min {minLength || 3} characters
                    </span>
                    <span className={username.length <= (maxLength || 20) ? 'text-success' : 'text-destructive'}>
                      Max {maxLength || 20} characters
                    </span>
                    {username && nameAvailable !== undefined && (
                      <span className={nameAvailable ? 'text-success' : 'text-destructive'}>
                        {nameAvailable ? 'Available' : 'Taken'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Profile Image Upload */}
              <div className="space-y-2">
                <Label htmlFor="image">Profile Image</Label>
                <div className="flex items-center space-x-4">
                  <input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={isUploadingToIPFS}
                  />
                  <Label
                    htmlFor="image"
                    className={`flex items-center justify-center w-32 h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors overflow-hidden ${
                      isUploadingToIPFS 
                        ? 'border-muted-foreground/25 cursor-not-allowed' 
                        : ipfsHash 
                          ? 'border-success/50 hover:border-success' 
                          : 'border-muted-foreground/25 hover:border-primary/50'
                    }`}
                  >
                    {isUploadingToIPFS ? (
                      <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
                    ) : previewUrl ? (
                      <img 
                        src={previewUrl} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                      />
                    ) : ipfsHash ? (
                      <CheckCircle className="w-8 h-8 text-success" />
                    ) : (
                      <Upload className="w-8 h-8 text-muted-foreground" />
                    )}
                  </Label>
                  <div className="flex-1">
                    <p className="font-medium">Upload Profile Image</p>
                    <p className="text-sm text-muted-foreground">
                      {isUploadingToIPFS 
                        ? 'Uploading to IPFS...' 
                        : ipfsHash 
                          ? 'Image uploaded successfully to IPFS' 
                          : 'Click to upload an image (JPEG, PNG, GIF, WebP, max 5MB)'
                      }
                    </p>
                    {uploadedFile && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {uploadedFile.name} ({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)
                      </p>
                    )}
                    {ipfsHash && (
                      <p className="text-xs text-muted-foreground font-mono break-all mt-1">
                        IPFS: {ipfsHash}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Registration Status */}
              {isPending && (
                <div className="text-center p-4 bg-primary/5 rounded-lg border">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                  <p className="text-sm">
                    {hash ? 'Confirming transaction...' : 'Processing registration...'}
                  </p>
                  {hash && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Transaction: {hash.slice(0, 10)}...{hash.slice(-8)}
                    </p>
                  )}
                </div>
              )}

              {/* Registration Button */}
              <Button
                onClick={handleRegister}
                disabled={!canRegister}
                variant="web3"
                size="lg"
                className="w-full"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    {hash ? 'Confirming...' : 'Processing...'}
                  </>
                ) : isUploadingToIPFS ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Uploading to IPFS...
                  </>
                ) : (
                  'Register Identity'
                )}
              </Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  )
}

export default Register