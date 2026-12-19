import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Eye, EyeOff, Mail, Lock, User, Phone, GraduationCap, BookOpen, Zap } from "lucide-react";
import { apiService } from "@/lib/api";

export default function Auth() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "student" as "student" | "teacher",
  });

  // Test credentials from seeder
  const testCredentials = {
    student: {
      email: "john.smith@student.com",
      password: "Abcd@1234",
      name: "John Smith",
      phone: "+1234567890"
    },
    teacher: {
      email: "sarah.johnson@ptepractice.com",
      password: "Abcd@1234",
      name: "Dr. Sarah Johnson",
      phone: "+1234567890"
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const data = await apiService.login({
        email: loginForm.email,
        password: loginForm.password,
      });

      // Store token in localStorage
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Navigate to dashboard after successful login
      navigate("/");
    } catch (error) {
      console.error('Login error:', error);
      alert(error instanceof Error ? error.message : 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Validate passwords match
    if (registerForm.password !== registerForm.confirmPassword) {
      alert('Passwords do not match');
      setIsLoading(false);
      return;
    }

    try {
      const data = await apiService.register({
        name: registerForm.name,
        email: registerForm.email,
        phone: registerForm.phone,
        password: registerForm.password,
        role: registerForm.role,
      });

      // Store token in localStorage
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Navigate to dashboard after successful registration
      navigate("/");
    } catch (error) {
      console.error('Registration error:', error);
      alert(error instanceof Error ? error.message : 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    
    // Simulate Google OAuth
    setTimeout(() => {
      setIsLoading(false);
      navigate("/");
    }, 2000);
  };

  // Auto-fill helpers
  const fillStudentCredentials = () => {
    setRegisterForm({
      ...registerForm,
      role: "student",
      name: testCredentials.student.name,
      email: testCredentials.student.email,
      phone: testCredentials.student.phone,
      password: testCredentials.student.password,
      confirmPassword: testCredentials.student.password,
    });
  };

  const fillTeacherCredentials = () => {
    setRegisterForm({
      ...registerForm,
      role: "teacher",
      name: testCredentials.teacher.name,
      email: testCredentials.teacher.email,
      phone: testCredentials.teacher.phone,
      password: testCredentials.teacher.password,
      confirmPassword: testCredentials.teacher.password,
    });
  };

  const fillLoginCredentials = (role: "student" | "teacher") => {
    setLoginForm({
      email: testCredentials[role].email,
      password: testCredentials[role].password,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pte-teal-light via-white to-pte-teal flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-pte-teal rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">PTE</span>
          </div>
          <h1 className="text-2xl font-bold text-pte-gray-dark mb-2">
            Welcome to PTE Academy
          </h1>
          <p className="text-pte-gray-medium">
            Sign in to continue your learning journey
          </p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className="pb-4">
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              {/* Login Tab */}
              <TabsContent value="login" className="mt-6">
                {/* Auto-fill helpers for login */}
                <div className="mb-4 p-3 bg-pte-teal-light rounded-lg">
                  <p className="text-sm text-pte-gray-dark mb-2 font-medium">Quick Fill (Test Credentials):</p>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fillLoginCredentials("student")}
                      className="text-xs"
                    >
                      <Zap className="h-3 w-3 mr-1" />
                      Student
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fillLoginCredentials("teacher")}
                      className="text-xs"
                    >
                      <Zap className="h-3 w-3 mr-1" />
                      Teacher
                    </Button>
                  </div>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-pte-gray-medium" />
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="Enter your email"
                        value={loginForm.email}
                        onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-pte-gray-medium" />
                      <Input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                        className="pl-10 pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-pte-gray-medium hover:text-pte-gray-dark"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="remember"
                        className="rounded border-pte-gray-medium"
                      />
                      <Label htmlFor="remember" className="text-sm text-pte-gray-medium">
                        Remember me
                      </Label>
                    </div>
                    <button
                      type="button"
                      className="text-sm text-pte-teal hover:text-pte-teal-dark font-medium"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-pte-teal hover:bg-pte-teal-dark"
                    disabled={isLoading}
                  >
                    {isLoading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              </TabsContent>

              {/* Register Tab */}
              <TabsContent value="register" className="mt-6">
                {/* Auto-fill helpers for registration */}
                <div className="mb-4 p-3 bg-pte-teal-light rounded-lg">
                  <p className="text-sm text-pte-gray-dark mb-2 font-medium">Quick Fill (Test Credentials):</p>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={fillStudentCredentials}
                      className="text-xs"
                    >
                      <Zap className="h-3 w-3 mr-1" />
                      Student Fill
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={fillTeacherCredentials}
                      className="text-xs"
                    >
                      <Zap className="h-3 w-3 mr-1" />
                      Teacher Fill
                    </Button>
                  </div>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                  {/* Role Selection */}
                  <div className="space-y-2">
                    <Label>I want to join as:</Label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRegisterForm({ ...registerForm, role: "student" })}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          registerForm.role === "student"
                            ? "border-pte-teal bg-pte-teal-light"
                            : "border-pte-gray-medium hover:border-pte-teal"
                        }`}
                      >
                        <div className="flex flex-col items-center space-y-2">
                          <GraduationCap className={`h-6 w-6 ${
                            registerForm.role === "student" ? "text-pte-teal" : "text-pte-gray-medium"
                          }`} />
                          <span className={`text-sm font-medium ${
                            registerForm.role === "student" ? "text-pte-teal" : "text-pte-gray-medium"
                          }`}>
                            Student
                          </span>
                        </div>
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => setRegisterForm({ ...registerForm, role: "teacher" })}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          registerForm.role === "teacher"
                            ? "border-pte-teal bg-pte-teal-light"
                            : "border-pte-gray-medium hover:border-pte-teal"
                        }`}
                      >
                        <div className="flex flex-col items-center space-y-2">
                          <BookOpen className={`h-6 w-6 ${
                            registerForm.role === "teacher" ? "text-pte-teal" : "text-pte-gray-medium"
                          }`} />
                          <span className={`text-sm font-medium ${
                            registerForm.role === "teacher" ? "text-pte-teal" : "text-pte-gray-medium"
                          }`}>
                            Teacher
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-pte-gray-medium" />
                      <Input
                        id="name"
                        type="text"
                        placeholder="Enter your full name"
                        value={registerForm.name}
                        onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-pte-gray-medium" />
                      <Input
                        id="register-email"
                        type="email"
                        placeholder="Enter your email"
                        value={registerForm.email}
                        onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-pte-gray-medium" />
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="Enter your phone number"
                        value={registerForm.phone}
                        onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-pte-gray-medium" />
                      <Input
                        id="register-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password"
                        value={registerForm.password}
                        onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                        className="pl-10 pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-pte-gray-medium hover:text-pte-gray-dark"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-pte-gray-medium" />
                      <Input
                        id="confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm your password"
                        value={registerForm.confirmPassword}
                        onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                        className="pl-10 pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-3 text-pte-gray-medium hover:text-pte-gray-dark"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="terms"
                      className="rounded border-pte-gray-medium"
                      required
                    />
                    <Label htmlFor="terms" className="text-sm text-pte-gray-medium">
                      I agree to the{" "}
                      <button type="button" className="text-pte-teal hover:text-pte-teal-dark font-medium">
                        Terms of Service
                      </button>{" "}
                      and{" "}
                      <button type="button" className="text-pte-teal hover:text-pte-teal-dark font-medium">
                        Privacy Policy
                      </button>
                    </Label>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-pte-teal hover:bg-pte-teal-dark"
                    disabled={isLoading}
                  >
                    {isLoading ? "Creating account..." : `Create ${registerForm.role === 'teacher' ? 'Teacher' : 'Student'} Account`}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator className="w-full" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-pte-gray-medium">Or continue with</span>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={handleGoogleAuth}
                disabled={isLoading}
              >
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                {isLoading ? "Signing in..." : "Continue with Google"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-sm text-pte-gray-medium">
            By continuing, you agree to our{" "}
            <button className="text-pte-teal hover:text-pte-teal-dark font-medium">
              Terms of Service
            </button>{" "}
            and{" "}
            <button className="text-pte-teal hover:text-pte-teal-dark font-medium">
              Privacy Policy
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
