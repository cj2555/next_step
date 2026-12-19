import { HeroBanner } from "@/components/HeroBanner";
import { TargetSection } from "@/components/TargetSection";
import { PracticeSection } from "@/components/PracticeSection";
import { StudyTools } from "@/components/StudyTools";
import { PTEStudyPlan } from "@/components/PTEStudyPlan";

const Index = () => {
  return (
    <>
      <HeroBanner />
      <div className="mt-8">
        <TargetSection />
      </div>
      <PracticeSection />
      <StudyTools />
      <PTEStudyPlan />
    </>
  );
};

export default Index;
