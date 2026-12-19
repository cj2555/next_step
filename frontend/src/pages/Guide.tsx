import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronRight, ChevronDown, BookOpen, MessageCircle, PenTool, Eye, Headphones, Edit3, Plus } from "lucide-react";
import { apiClient } from "../lib/api";

const Guide = () => {
  const { section } = useParams();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(section || 'pte-guide');
  const [expandedSections, setExpandedSections] = useState<string[]>(['pte-guide']);
  const [selectedTopic, setSelectedTopic] = useState<{section: string, topicNumber: number, title: string} | null>(null);
  const [topicContent, setTopicContent] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const guideSections = [
    {
      id: 'pte-guide',
      title: 'PTE Guide',
      icon: BookOpen,
      content: {
        title: 'PTE Academic Guide',
        description: 'Complete guide to PTE Academic test format, scoring, and preparation strategies.'
      }
    },
    {
      id: 'speaking',
      title: 'Speaking Guide',
      icon: MessageCircle,
      content: {
        title: 'Speaking Skills',
        description: 'Master PTE Speaking tasks with expert tips and practice strategies.',
        topics: [
          { title: 'Speaking Skills', number: 1 },
          { title: 'How to tune your microphone', number: 2 },
          { title: 'Read Aloud', number: 3 },
          { title: 'Repeat Sentence', number: 4 },
          { title: 'Describe Image', number: 5 },
          { title: 'Retell Lecture', number: 6 },
          { title: 'Respond to a Situation (Core)', number: 7 },
          { title: 'Answer Short Question', number: 8 },
          { title: 'PTE Speaking Courses', number: 9 },
          { title: 'PTE Speaking Classes', number: 10 }
        ]
      }
    },
    {
      id: 'writing',
      title: 'Writing Guide',
      icon: PenTool,
      content: {
        title: 'Writing Skills',
        description: 'Excel in PTE Writing tasks with comprehensive guides and practice materials.',
        topics: [
          { title: 'Writing Skills', number: 11 },
          { title: 'Summarize Written Text', number: 12 },
          { title: 'Write Essay', number: 13 },
          { title: 'Summarize Written Text (Core)', number: 14 },
          { title: 'Write Email (Core)', number: 15 },
          { title: 'PTE Writing Courses', number: 16 },
          { title: 'PTE Writing Classes', number: 17 }
        ]
      }
    },
    {
      id: 'reading',
      title: 'Reading Guide',
      icon: Eye,
      content: {
        title: 'Reading Skills',
        description: 'Improve your PTE Reading performance with targeted strategies and practice.',
        topics: [
          { title: 'Reading Skills', number: 18 },
          { title: 'Fill in Blank Dropdown', number: 19 },
          { title: 'Multiple Choice (Multiple)', number: 20 },
          { title: 'Re-order Paragraphs', number: 21 },
          { title: 'Fill in Blank (D & D)', number: 22 },
          { title: 'Multiple Choice (Single)', number: 23 },
          { title: 'PTE Reading Courses', number: 24 },
          { title: 'PTE Reading Classes', number: 25 }
        ]
      }
    },
    {
      id: 'listening',
      title: 'Listening Guide',
      icon: Headphones,
      content: {
        title: 'Listening Skills',
        description: 'Enhance your PTE Listening abilities with proven techniques and practice exercises.',
        topics: [
          { title: 'Listening Skills', number: 26 },
          { title: 'Summarize Spoken Text', number: 27 },
          { title: 'Summarize Spoken Text (Core)', number: 28 },
          { title: 'Multiple Choice (Multiple)', number: 29 },
          { title: 'Fill in Blank', number: 30 },
          { title: 'Highlight Correct Summary', number: 31 },
          { title: 'Multiple Choice (Single)', number: 32 },
          { title: 'Select Missing Word', number: 33 },
          { title: 'Highlight Incorrect Words', number: 34 },
          { title: 'Write From Dictation', number: 35 },
          { title: 'PTE Listening Courses', number: 36 },
          { title: 'PTE Listening Classes', number: 37 }
        ]
      }
    }
  ];

  const handleSectionClick = (sectionId: string) => {
    setActiveSection(sectionId);
    navigate(`/guide/${sectionId}`);
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const fetchTopicContent = async (sectionId: string, topicNumber: number) => {
    setLoading(true);
    try {
      const response = await apiClient.get(`/guide-topics/topic/${topicNumber}`);
      if (response.success) {
        setTopicContent(response.data.content);
        setSelectedTopic({
          section: response.data.section,
          topicNumber: topicNumber,
          title: response.data.title
        });
      } else {
        setTopicContent('');
        setSelectedTopic(null);
      }
    } catch (error) {
      console.error('Error fetching topic content:', error);
      setTopicContent('');
      setSelectedTopic(null);
    } finally {
      setLoading(false);
    }
  };

  const handleTopicClick = (sectionId: string, topic: string, topicNumber: number) => {
    setActiveSection(sectionId);
    navigate(`/guide/${sectionId}`);
    fetchTopicContent(sectionId, topicNumber);
  };

  const handleEditTopic = (sectionId: string, topic: string, topicNumber: number) => {
    setSelectedTopic({
      section: sectionId,
      topicNumber: topicNumber,
      title: topic
    });
    setTopicContent('');
    setShowEditDialog(true);
  };

  const currentSection = guideSections.find(s => s.id === activeSection) || guideSections[0];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Aside Navigation */}
          <aside className="lg:w-80 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-pte-gray-dark mb-6">Study Guide</h2>
            <nav className="space-y-1">
              {guideSections.map((section) => (
                <div key={section.id}>
                  <button
                    onClick={() => {
                      handleSectionClick(section.id);
                      toggleSection(section.id);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors ${
                      activeSection === section.id
                        ? 'bg-pte-teal-light text-pte-teal border border-pte-teal'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <section.icon className="h-5 w-5" />
                      <span className="font-medium">{section.title}</span>
                    </div>
                    {section.content.topics ? (
                      expandedSections.includes(section.id) ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>
                  
                  {/* Nested Topics */}
                  {section.content.topics && expandedSections.includes(section.id) && (
                    <div className="ml-6 mt-2 space-y-1">
                      {section.content.topics.map((topic, index) => (
                        <div key={index} className="flex items-center group">
                          <button
                            onClick={() => handleTopicClick(section.id, topic.title, topic.number)}
                            className="flex-1 flex items-center p-2 rounded-lg text-left text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-800 transition-colors"
                          >
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-3"></div>
                            <span className="font-medium text-gray-500 mr-2">#{topic.number}</span>
                            <span>{topic.title}</span>
                          </button>
                          <button
                            onClick={() => handleEditTopic(section.id, topic.title, topic.number)}
                            className="ml-2 p-1 rounded hover:bg-gray-100 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Edit content"
                          >
                            <Plus className="h-4 w-4 text-gray-500" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            {selectedTopic ? (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h1 className="text-3xl font-bold text-pte-gray-dark mb-2">
                      {selectedTopic.title}
                    </h1>
                    <p className="text-lg text-gray-600 capitalize">
                      {selectedTopic.section} Guide
                    </p>
                  </div>
                  <button
                    onClick={() => setShowEditDialog(true)}
                    className="flex items-center px-4 py-2 bg-pte-teal text-white rounded-lg hover:bg-pte-teal-dark transition-colors"
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    Edit Content
                  </button>
                </div>

                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pte-teal"></div>
                  </div>
                ) : topicContent ? (
                  <div 
                    className="prose prose-lg max-w-none"
                    dangerouslySetInnerHTML={{ __html: topicContent }}
                  />
                ) : (
                  <div className="text-center py-12">
                    <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">
                      No Content Available
                    </h3>
                    <p className="text-gray-500 mb-4">
                      This topic doesn't have any content yet.
                    </p>
                    <button
                      onClick={() => setShowEditDialog(true)}
                      className="px-6 py-2 bg-pte-teal text-white rounded-lg hover:bg-pte-teal-dark transition-colors"
                    >
                      Add Content
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  Select a Topic
                </h3>
                <p className="text-gray-500">
                  Choose a topic from the sidebar to view its content.
                </p>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Edit Dialog */}
      {showEditDialog && selectedTopic && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-xl font-semibold text-pte-gray-dark">
                  Edit Content: {selectedTopic.title}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Section: {selectedTopic.section} | Topic #{selectedTopic.topicNumber}
                </p>
              </div>
              <button
                onClick={() => setShowEditDialog(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Content (HTML)
                </label>
                <textarea
                  value={topicContent}
                  onChange={(e) => setTopicContent(e.target.value)}
                  className="w-full h-96 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pte-teal focus:border-pte-teal"
                  placeholder="Enter HTML content here..."
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowEditDialog(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    try {
                      const response = await apiClient.post('/guide-topics', {
                        section: selectedTopic.section,
                        topic_number: selectedTopic.topicNumber,
                        title: selectedTopic.title,
                        content: topicContent
                      });
                      
                      if (response.success) {
                        setShowEditDialog(false);
                        // Refresh the content if we're viewing this topic
                        if (selectedTopic) {
                          fetchTopicContent(selectedTopic.section, selectedTopic.topicNumber);
                        }
                      }
                    } catch (error) {
                      console.error('Error saving content:', error);
                      alert('Error saving content. Please try again.');
                    }
                  }}
                  className="px-4 py-2 bg-pte-teal text-white rounded-lg hover:bg-pte-teal-dark"
                >
                  Save Content
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Guide;
