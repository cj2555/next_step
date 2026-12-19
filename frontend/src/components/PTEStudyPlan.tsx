import { Play, FileText, User, Calendar, Target, BookOpen } from "lucide-react"
import { ChevronRight } from "lucide-react"
import { useState, useEffect } from "react"
import { videoCourseApi, VideoCourse, CourseVideo } from "../lib/api"

export const PTEStudyPlan = () => {
  const [videoCourses, setVideoCourses] = useState<VideoCourse[]>([])
  const [selectedCourse, setSelectedCourse] = useState<VideoCourse | null>(null)
  const [courseVideos, setCourseVideos] = useState<CourseVideo[]>([])
  const [loading, setLoading] = useState(true)
  const [videosLoading, setVideosLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedVideo, setSelectedVideo] = useState<CourseVideo | null>(null)
  const [showVideoModal, setShowVideoModal] = useState(false)

  useEffect(() => {
    const fetchVideoCourses = async () => {
      try {
        setLoading(true)
        const response = await videoCourseApi.getAll()
        setVideoCourses(response.data)
        // Auto-select first course if available
        if (response.data.length > 0) {
          setSelectedCourse(response.data[0])
          fetchCourseVideos(response.data[0].id)
        }
      } catch (err) {
        setError('Failed to load video courses')
        console.error('Error fetching video courses:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchVideoCourses()
  }, [])

  const fetchCourseVideos = async (courseId: number) => {
    try {
      setVideosLoading(true)
      const response = await videoCourseApi.getVideos(courseId)
      setCourseVideos(response.data.videos)
    } catch (err) {
      setError('Failed to load course videos')
      console.error('Error fetching course videos:', err)
    } finally {
      setVideosLoading(false)
    }
  }

  const handleCourseSelect = (course: VideoCourse) => {
    setSelectedCourse(course)
    fetchCourseVideos(course.id)
  }

  // Generate study days from video courses
  const generateStudyDays = () => {
    if (!videoCourses.length) return []
    
    return videoCourses.map((course, index) => ({
      day: `Course ${index + 1}`,
      title: course.title,
      completed: index < 2, // First 2 courses completed
      current: index === 2, // Course 3 is current
      course: course
    }))
  }

  const studyDays = generateStudyDays()

  const handleVideoClick = (video: CourseVideo) => {
    setSelectedVideo(video)
    setShowVideoModal(true)
  }

  const handleStudyDayClick = (day: any) => {
    if (day.course) {
      handleCourseSelect(day.course)
    }
  }

  const handleAssignmentClick = () => {
    // Handle assignment click - could open assignment modal or navigate
    alert('Assignment feature coming soon!')
  }

  const handleTeacherHelpClick = () => {
    // Handle teacher help click
    alert('Teacher help feature coming soon!')
  }

  return (
    <div className="mt-6">
      {/* Enhanced Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-pte-teal to-pte-teal-dark rounded-lg flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-pte-gray-dark bg-gradient-to-r from-pte-teal to-pte-teal-dark bg-clip-text text-transparent">
              {selectedCourse ? selectedCourse.title : 'NEXT STEP PTE Study Plan'}
            </h1>
            <p className="text-pte-gray-medium flex items-center gap-2 mt-1">
              <Calendar className="w-4 h-4" />
              {videoCourses.length > 0 ? `${videoCourses.length} Video Courses Available` : 'Learn PTE In 23 Days'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-gradient-to-r from-pte-teal-light to-pte-teal p-2 rounded-lg">
          <Target className="w-4 h-4 text-white" />
          <span className="text-white font-semibold text-sm">Progress: 33%</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left Side - Study Days */}
        <div className="flex-1">
          <div className="bg-gradient-to-br from-white via-pte-teal-light/5 to-pte-teal-light/10 rounded-2xl p-6 shadow-lg border border-pte-teal-light/20 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-pte-teal/10 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-pte-teal/5 to-transparent rounded-full translate-y-12 -translate-x-12"></div>
            
            <div className="relative z-10">
              <h2 className="text-lg font-semibold text-pte-gray-dark mb-4 flex items-center gap-2">
                <div className="w-6 h-6 bg-pte-teal rounded-md flex items-center justify-center">
                  <BookOpen className="w-3 h-3 text-white" />
                </div>
                Video Courses
              </h2>
              
              {/* Study days list */}
              <div className="space-y-3">
                {studyDays.map((item, index) => (
                  <div
                    key={index}
                    onClick={() => handleStudyDayClick(item)}
                    className={`group relative p-4 rounded-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer ${
                      selectedCourse?.id === item.course?.id
                        ? "bg-gradient-to-r from-[#04656D] to-[#034a52] text-white shadow-lg shadow-[#04656D]/25" 
                        : item.completed 
                        ? "bg-gradient-to-r from-green-50 to-green-100 border border-green-200 text-green-800" 
                        : "bg-white border border-gray-100 text-pte-gray-dark hover:border-pte-teal-light hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                        selectedCourse?.id === item.course?.id
                          ? "bg-white/20 text-white" 
                          : item.completed 
                          ? "bg-green-500 text-white" 
                          : "bg-pte-gray-light text-pte-gray-medium"
                      }`}>
                        {item.completed ? "✓" : index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-xs opacity-80">{item.day}</div>
                        <div className="font-medium text-sm">{item.title}</div>
                        {item.course?.description && (
                          <div className="text-xs opacity-60 mt-1 line-clamp-2">{item.course.description}</div>
                        )}
                      </div>
                      {selectedCourse?.id === item.course?.id && (
                        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Resources */}
        <div className="flex-1">
          <div className="bg-gradient-to-br from-[#04656D] to-[#034a52] rounded-2xl p-6 text-white space-y-4 shadow-lg relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
            
            <div className="relative z-10">

              {/* Watch Lesson Videos */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    <Play className="w-4 h-4" />
                  </div>
                  <h2 className="text-lg font-semibold">
                    {selectedCourse ? selectedCourse.title : 'Watch Lesson Videos'}
                  </h2>
                </div>

                {videosLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 animate-pulse">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-white/20 rounded-lg"></div>
                          <div className="h-4 bg-white/20 rounded w-3/4"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : error ? (
                  <div className="bg-red-500/20 border border-red-500/30 rounded-xl p-4 text-red-200">
                    <p className="text-sm">{error}</p>
                  </div>
                ) : courseVideos.length === 0 ? (
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-white/70 text-center">
                    <p className="text-sm">No videos available for this course</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {courseVideos.map((video) => (
                      <div key={video.id} onClick={() => handleVideoClick(video)} className="group bg-white/10 backdrop-blur-sm rounded-xl p-4 flex items-center justify-between text-white hover:bg-white/20 transition-all duration-300 cursor-pointer border border-white/10">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors">
                            <Play className="w-4 h-4" />
                          </div>
                          <div className="flex-1">
                            <span className="font-medium text-sm block">{video.title}</span>
                            {video.duration_seconds && (
                              <span className="text-xs text-white/60">
                                {Math.floor(video.duration_seconds / 60)}:{(video.duration_seconds % 60).toString().padStart(2, '0')}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Assignment */}
              <div onClick={handleAssignmentClick} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-white border border-white/10 hover:bg-white/20 transition-all duration-300 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-orange-400 rounded-lg flex items-center justify-center">
                      <FileText className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="font-semibold text-sm">Assignment</div>
                      <div className="text-xs text-white/80">
                        Download the assignment document and complete it accordingly
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/70" />
                </div>
              </div>

              {/* Teacher Help */}
              <div onClick={handleTeacherHelpClick} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-white border border-white/10 hover:bg-white/20 transition-all duration-300 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="font-semibold text-sm">Teacher Help</div>
                      <div className="text-xs text-white/80">Submit your assignments to be marked by teachers</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/70" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Modal */}
      {showVideoModal && selectedVideo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">{selectedVideo.title}</h3>
              <button
                onClick={() => setShowVideoModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            <div className="p-4">
              <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden mb-4">
                <iframe
                  src={selectedVideo.video_url}
                  className="w-full h-full"
                  allowFullScreen
                  title={selectedVideo.title}
                />
              </div>
              <div className="text-sm text-gray-600">
                <p className="mb-2">{selectedVideo.description}</p>
                {selectedVideo.duration_seconds && (
                  <p className="text-xs text-gray-500">
                    Duration: {Math.floor(selectedVideo.duration_seconds / 60)}:{(selectedVideo.duration_seconds % 60).toString().padStart(2, '0')}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
