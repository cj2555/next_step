import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

export const HeroBanner = () => {
  return (
    <div className="bg-cover bg-center bg-no-repeat rounded-xl p-8 text-white relative overflow-hidden" style={{ backgroundImage: 'url(/assets/backgorunds/dashboard_headline_bg.png)' }}>
      <div className="absolute inset-0 bg-gradient-to-br from-[#04656D]/90 to-[#034a52]/90 rounded-xl"></div>
      <div className="absolute top-4 right-8 opacity-20">
      </div>
      
      <div className="relative z-10">
        <div className="inline-block bg-white/20 px-3 py-1 rounded-full text-xs font-medium mb-4">
          ONLINE COURSE
        </div>
        
        <h1 className="text-2xl font-bold mb-6 leading-tight">
          Sharpen Your Skills With<br />
          Professional Online Courses
        </h1>
        
        <Button variant="pte-hero" className="rounded-full px-6">
          <Play className="h-4 w-4 fill-current" />
          Join Now
        </Button>
      </div>
    </div>
  );
};