import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Clock, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiService, SkillCategory, MockTest } from "@/lib/api";

export default function MockTests() {
  const navigate = useNavigate();
  const [skillCategories, setSkillCategories] = useState<SkillCategory[]>([]);
  const [fullTests, setFullTests] = useState<MockTest[]>([]);
  const [sectionTests, setSectionTests] = useState<MockTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('full-tests');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [skillCategoriesResponse, fullTestsResponse] = await Promise.all([
          apiService.getSkillCategories(),
          apiService.getMockTests('full')
        ]);
        
        setSkillCategories(skillCategoriesResponse.data);
        setFullTests(fullTestsResponse.data);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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

  const handleCategoryClick = async (category: SkillCategory) => {
    if (activeTab === 'section-tests') {
      try {
        const response = await apiService.getMockTestsBySkillCategory(category.id);
        setSectionTests(response.data);
        // You could navigate to a section tests page or show them in a modal
        // For now, we'll just update the state
      } catch (error) {
        console.error('Failed to fetch section tests:', error);
      }
    } else {
      navigate(`/task-types/${category.id}`);
    }
  };

  const handleMockTestClick = (mockTest: MockTest) => {
    // Navigate to mock test page
    navigate(`/mock-test/${mockTest.id}`);
  };

  const renderSkillCategories = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {loading ? (
        // Loading skeleton
        Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="animate-pulse">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-gray-200 rounded-full mb-4"></div>
              <div className="h-6 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </CardContent>
          </Card>
        ))
      ) : (
        skillCategories.map((category) => (
          <Card
            key={category.id}
            className="bg-white hover:shadow-lg transition-all duration-200 cursor-pointer group hover:scale-105"
            onClick={() => handleCategoryClick(category)}
          >
            <CardContent className="p-6 relative">
              <div className="absolute top-4 right-4">
                <Heart className="h-5 w-5 text-pte-teal opacity-80" />
              </div>
              
              <div className="w-12 h-12 bg-pte-teal/10 rounded-full flex items-center justify-center mb-4">
                <img 
                  src={getIconForCategory(category.category_name)} 
                  alt={category.category_name} 
                  className="h-6 w-6" 
                />
              </div>
              
              <h3 className="text-lg font-semibold mb-1 capitalize text-pte-gray-dark">
                {category.category_name}
              </h3>
              <p className="text-sm text-pte-gray-medium">
                {getSubtitleForCategory(category.category_name)}
              </p>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );

  const renderMockTests = (tests: MockTest[]) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {tests.map((test) => (
        <Card
          key={test.id}
          className="bg-white hover:shadow-lg transition-all duration-200 cursor-pointer group hover:scale-105"
          onClick={() => handleMockTestClick(test)}
        >
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-pte-teal/10 rounded-full flex items-center justify-center">
                <FileText className="h-6 w-6 text-pte-teal" />
              </div>
              <Heart className="h-5 w-5 text-pte-teal opacity-80" />
            </div>
            
            <h3 className="text-lg font-semibold mb-2 text-pte-gray-dark">
              {test.title}
            </h3>
            
            <p className="text-sm text-pte-gray-medium mb-4 line-clamp-3">
              {test.description}
            </p>
            
            <div className="flex items-center justify-between text-sm text-pte-gray-medium">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{test.duration_minutes} min</span>
              </div>
              <div className="flex items-center gap-1">
                <FileText className="h-4 w-4" />
                <span>{test.total_questions} questions</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-pte-gray-dark">Mock Tests</h1>
        <p className="text-pte-gray-medium">Practice with full-length mock tests</p>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="full-tests">Full Tests</TabsTrigger>
          <TabsTrigger value="section-tests">Section Tests</TabsTrigger>
        </TabsList>
        
        <TabsContent value="full-tests" className="mt-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-pte-gray-dark">Full Mock Tests</h2>
            <p className="text-pte-gray-medium">Complete PTE Academic tests covering all sections</p>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Card key={index} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="w-12 h-12 bg-gray-200 rounded-full mb-4"></div>
                      <div className="h-6 bg-gray-200 rounded mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                      <div className="flex justify-between">
                        <div className="h-4 bg-gray-200 rounded w-16"></div>
                        <div className="h-4 bg-gray-200 rounded w-20"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              renderMockTests(fullTests)
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="section-tests" className="mt-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-pte-gray-dark">Section Tests</h2>
            <p className="text-pte-gray-medium">Practice individual sections: Speaking, Writing, Reading, and Listening</p>
            {sectionTests.length > 0 ? (
              renderMockTests(sectionTests)
            ) : (
              renderSkillCategories()
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
