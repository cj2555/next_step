import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiService, SkillCategory } from "@/lib/api";

export const PracticeSection = () => {
  const navigate = useNavigate();
  const [skillCategories, setSkillCategories] = useState<SkillCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSkillCategories = async () => {
      try {
        const response = await apiService.getSkillCategories();
        setSkillCategories(response.data);
      } catch (error) {
        console.error('Failed to fetch skill categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSkillCategories();
  }, []);
  // Icon mapping for skill categories
  const getIconForCategory = (categoryName: string) => {
    const iconMap: { [key: string]: string } = {
      'speaking': "/assets/icons/speaking_dashboard_logo.png",
      'writing': "/assets/icons/writing_dashboard_logo.png",
      'reading': "/assets/icons/reading_dashboard_logo.png",
      'listening': "/assets/icons/listening_dashboard_logo.png",
    };
    return iconMap[categoryName.toLowerCase()] || "/assets/icons/speaking_dashboard_logo.png";
  };

  // Subtitle mapping for skill categories
  const getSubtitleForCategory = (categoryName: string) => {
    const subtitleMap: { [key: string]: string } = {
      'speaking': "AI Score & Pronunciation",
      'writing': "AI Score & Correction",
      'reading': "Immediate Feedback",
      'listening': "Questions Daily Updated",
    };
    return subtitleMap[categoryName.toLowerCase()] || "Practice & Learn";
  };

  const handleCategoryClick = (category: SkillCategory) => {
    navigate(`/task-types/${category.id}`);
  };

  return (
    <div className="mt-8">
      <h2 className="text-lg font-semibold text-pte-gray-dark mb-6">Practice</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {loading ? (
          // Loading skeleton
          Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-6 relative overflow-hidden animate-pulse border-2 border-gray-200"
            >
              <div className="w-12 h-12 bg-pte-teal/10 rounded-full mb-4"></div>
              <div className="h-6 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))
        ) : (
          skillCategories.map((category) => (
            <div
              key={category.id}
              className="bg-gradient-to-br from-[#04656D] to-[#034a52] rounded-xl p-6 text-white relative overflow-hidden group hover:scale-105 hover:shadow-xl transition-all duration-300 cursor-pointer border-2 border-[#04656D]/20 hover:border-[#04656D]/50 shadow-lg hover:shadow-xl"
              onClick={() => handleCategoryClick(category)}
            >
              {/* Click indicator */}
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
              </div>
              
              
              <div className="relative z-10">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-4 group-hover:bg-white/30 transition-colors duration-300">
                  <img 
                    src={getIconForCategory(category.category_name)} 
                    alt={category.category_name} 
                    className="h-6 w-6 group-hover:scale-110 transition-transform duration-300" 
                  />
                </div>
                
                <h3 className="text-lg font-semibold mb-1 capitalize text-white group-hover:text-white/90 transition-colors duration-300">{category.category_name}</h3>
                <p className="text-sm text-white/80 group-hover:text-white transition-colors duration-300">{getSubtitleForCategory(category.category_name)}</p>
                
                {/* Click hint */}
                <div className="mt-3">
                  <div className="flex items-center gap-1 text-xs text-white/80">
                    <span>Click to practice</span>
                    <div className="w-1 h-1 bg-white rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};