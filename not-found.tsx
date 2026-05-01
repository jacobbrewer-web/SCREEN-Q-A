import { Link } from "wouter";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background text-foreground relative overflow-hidden">
      {/* Ambient background */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none mix-blend-screen bg-cover bg-center"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/tech-bg.png)` }}
      />
      
      <div className="glass-panel p-12 rounded-3xl text-center max-w-md w-full mx-4 relative z-10 border border-white/5 shadow-2xl">
        <div className="w-20 h-20 bg-secondary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
          <FileQuestion className="w-10 h-10 text-muted-foreground" />
        </div>
        
        <h1 className="text-3xl font-display font-bold mb-3 text-gradient">404 Not Found</h1>
        <p className="text-muted-foreground mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        
        <Link href="/" className="w-full">
          <Button className="w-full" size="lg">Return Home</Button>
        </Link>
      </div>
    </div>
  );
}
