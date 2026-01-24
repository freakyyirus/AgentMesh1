"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Network,
  Check,
  Zap,
  Brain,
  Shield,
  Users,
  Building2,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export default function PricingPage() {
  const plans = [
    {
      name: "Starter",
      price: "$0",
      period: "forever",
      description: "Perfect for trying out AgentMesh X",
      features: [
        "5 tasks per month",
        "4 active agents",
        "Basic A2A communication",
        "Email support",
        "Community access",
      ],
      cta: "Get Started",
      popular: false,
    },
    {
      name: "Professional",
      price: "$49",
      period: "per month",
      description: "For teams building production workflows",
      features: [
        "Unlimited tasks",
        "4 active agents",
        "Advanced negotiation protocols",
        "Custom skill routing",
        "Priority support",
        "API access",
        "Document versioning",
        "Gap analysis reports",
      ],
      cta: "Start Free Trial",
      popular: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "contact us",
      description: "For organizations with advanced needs",
      features: [
        "Everything in Professional",
        "Custom agent development",
        "On-premise deployment",
        "SLA guarantee",
        "Dedicated support",
        "SSO & SAML",
        "Audit logs",
        "Custom integrations",
      ],
      cta: "Contact Sales",
      popular: false,
    },
  ];

  const features = [
    {
      icon: Brain,
      title: "Independent Agent Services",
      description: "Each agent runs as its own microservice with dedicated endpoints.",
    },
    {
      icon: Zap,
      title: "Real-time Processing",
      description: "Watch agents negotiate and produce outputs in real-time.",
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "SOC 2 compliant with end-to-end encryption.",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Share tasks and documents across your organization.",
    },
  ];

  return (
    <div className="min-h-screen bg-background gradient-mesh">
      <nav className="fixed top-0 w-full z-50 glass">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Network className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">AgentMesh X</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link href="/#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</Link>
            <Link href="/#agents" className="text-muted-foreground hover:text-foreground transition-colors">Agents</Link>
            <Link href="/pricing" className="text-foreground font-medium">Pricing</Link>
          </div>
          <Button asChild>
              <Link href="/">Sign In</Link>
            </Button>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm">Simple, transparent pricing</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Choose Your Plan
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Start free and scale as your document automation needs grow
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 mb-20">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className={`glass p-8 h-full flex flex-col ${plan.popular ? "border-primary glow" : ""}`}>
                  {plan.popular && (
                    <Badge className="w-fit mb-4 bg-primary">Most Popular</Badge>
                  )}
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">/{plan.period}</span>
                  </div>
                  <p className="text-muted-foreground mb-6">{plan.description}</p>
                  
                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-3">
                        <Check className="w-5 h-5 text-primary flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button 
                      className={`w-full gap-2 ${plan.popular ? "glow" : ""}`}
                      variant={plan.popular ? "default" : "outline"}
                      asChild
                    >
                      <Link href="/">
                        {plan.cta}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </Button>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Enterprise Features</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need to deploy agent-to-agent automation at scale
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="glass p-6 text-center h-full">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>

          <Card className="glass p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-2">Need a Custom Solution?</h3>
                  <p className="text-muted-foreground">
                    Talk to our team about enterprise pricing and custom agent development.
                  </p>
                </div>
              </div>
              <Button size="lg" variant="outline" className="gap-2">
                Contact Sales
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <footer className="py-12 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Network className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">AgentMesh X</span>
          </div>
          <div className="text-sm text-muted-foreground">
            2026 AgentMesh X. Production-ready A2A platform.
          </div>
        </div>
      </footer>
    </div>
  );
}
