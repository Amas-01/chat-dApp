import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowRight, MessageCircle, Shield, Users, Zap } from "lucide-react"
import { Link } from "react-router-dom"
import heroImage from "@/assets/hero-bg.jpg"

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden">
      {/* Hero Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-hero/90" />
      {/* Header */}
      <header className="relative z-10 px-6 py-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">AMAS Messenger</h1>
          </div>
          <Link to="/connect">
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
              Launch App
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <div className="animate-float">
            <h2 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Web3 Messaging
              <br />
              <span className="bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                Redefined
              </span>
            </h2>
          </div>
          
          <p className="text-xl md:text-2xl text-white/80 mb-8 max-w-2xl mx-auto leading-relaxed">
            Connect with users through ENS-based identities. Secure, decentralized, and built for the future of communication.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/register">
              <Button variant="connect" size="xl" className="w-full sm:w-auto">
                Get Started
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/faq">
              <Button variant="outline" size="xl" className="w-full sm:w-auto border-white/20 text-white hover:bg-white/10">
                Learn More
              </Button>
            </Link>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full animate-pulse" />
        <div className="absolute bottom-20 right-10 w-16 h-16 bg-blue-300/20 rounded-full animate-bounce" />
        <div className="absolute top-1/2 left-20 w-12 h-12 bg-purple-300/20 rounded-full animate-float" />
      </section>

      {/* Features Section */}
      <section className="px-6 py-20 bg-background/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Built for Web3 Communication
            </h3>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Experience the next generation of messaging with blockchain-backed identities and decentralized infrastructure.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-8 text-center hover:shadow-glow transition-smooth">
              <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold mb-4">Secure by Design</h4>
              <p className="text-muted-foreground">
                Built on Ethereum with smart contract security. Your identity and messages are protected by blockchain technology.
              </p>
            </Card>

            <Card className="p-8 text-center hover:shadow-glow transition-smooth">
              <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold mb-4">ENS Integration</h4>
              <p className="text-muted-foreground">
                Register unique usernames that work across the entire Web3 ecosystem. Own your digital identity.
              </p>
            </Card>

            <Card className="p-8 text-center hover:shadow-glow transition-smooth">
              <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-semibold mb-4">Lightning Fast</h4>
              <p className="text-muted-foreground">
                Optimized for speed with modern Web3 infrastructure. Connect and communicate without delays.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 bg-gradient-subtle">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Get Started?
          </h3>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join the future of Web3 communication. Connect your wallet and create your ENS-based identity today.
          </p>
          <Link to="/register">
            <Button variant="web3" size="xl">
              Launch AMAS Messenger
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Landing