import { BookOpen, Mic, Brain, BarChart3, Target, Zap, FileText, MessageCircle, PenTool, Eye, Headphones } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const StudyTools = () => {
  const navigate = useNavigate();

  const tools = [
    { icon: BookOpen, label: "Vocab Books", description: "Contains 90% exam vocabs", onClick: () => navigate('/vocab-books') },
    { icon: Mic, label: "Shadowing", description: "Improve oral in 14 days", onClick: () => navigate('/shadowing') },
    { icon: Brain, label: "AI Analysis", description: "Accurate score report analysis", onClick: () => navigate('/study-centre') },
    { icon: BarChart3, label: "Mock Tests", description: "Test & know your scores" },
    { icon: Target, label: "Zen Practice", description: "Batch Practice", onClick: () => navigate('/zen-practice') },
    { icon: Zap, label: "Focus Mode", description: "Focus Mode" },
  ];

  const guideItems = [
    { icon: FileText, label: "PTE Guide", onClick: () => navigate('/guide/pte-guide') },
    { icon: MessageCircle, label: "Speaking", onClick: () => navigate('/guide/speaking') },
    { icon: PenTool, label: "Writing", onClick: () => navigate('/guide/writing') },
    { icon: Eye, label: "Reading", onClick: () => navigate('/guide/reading') },
    { icon: Headphones, label: "Listening", onClick: () => navigate('/guide/listening') },
  ];

  return (
    <div className="mt-8">
      <h2 className="text-lg font-semibold text-pte-gray-dark mb-6">Study Tools</h2>
      
      <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
        {tools.map((tool, index) => (
          <div
            key={index}
            className="flex flex-col items-center p-4 bg-card rounded-xl border border-border hover:bg-pte-gray-light transition-colors cursor-pointer group"
            onClick={tool.onClick}
          >
            <div className="w-12 h-12 bg-pte-teal-light rounded-full flex items-center justify-center mb-3 group-hover:bg-pte-teal group-hover:text-white transition-colors">
              <tool.icon className="h-6 w-6 text-pte-teal group-hover:text-white" />
            </div>
            <span className="text-sm text-center text-pte-gray-medium font-medium mb-1">
              {tool.label}
            </span>
            <span className="text-xs text-center text-pte-gray-light">
              {tool.description}
            </span>
          </div>
        ))}
      </div>

      {/* Study Guide Section */}
      <div className="mt-12">
        <h2 className="text-lg font-semibold text-pte-gray-dark mb-6">Study Guide</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {guideItems.map((item, index) => (
            <div
              key={index}
              className="flex flex-col items-center p-4 bg-card rounded-xl border border-border hover:bg-pte-gray-light transition-colors cursor-pointer group"
              onClick={item.onClick}
            >
              <div className="w-12 h-12 bg-pte-teal-light rounded-full flex items-center justify-center mb-3 group-hover:bg-pte-teal group-hover:text-white transition-colors">
                <item.icon className="h-6 w-6 text-pte-teal group-hover:text-white" />
              </div>
              <span className="text-sm text-center text-pte-gray-medium font-medium">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};