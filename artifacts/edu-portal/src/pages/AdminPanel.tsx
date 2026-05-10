import { useState } from "react";
import { useLocation } from "wouter";
import {
  useGetDashboardStats,
  useListUsers,
  useListCourses,
  useBlockUser,
  useApproveCourse,
  getListUsersQueryKey,
  getListCoursesQueryKey,
  getGetDashboardStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  Users, BookOpen, DollarSign, ShieldCheck, TrendingUp, Search,
  CheckCircle, XCircle, Eye, Activity,
} from "lucide-react";

export default function AdminPanel() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [userSearch, setUserSearch] = useState("");
  const [courseSearch, setCourseSearch] = useState("");

  const { data: dashboard, isLoading: statsLoading } = useGetDashboardStats();
  const { data: users, isLoading: usersLoading } = useListUsers();
  const { data: coursesData, isLoading: coursesLoading } = useListCourses({ limit: 100 });

  const blockUser = useBlockUser({
    mutation: {
      onSuccess: (data) => {
        toast({ title: (data as any).isBlocked ? "User blocked" : "User unblocked" });
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
      },
      onError: () => toast({ title: "Error", description: "Failed to update user status.", variant: "destructive" }),
    },
  });

  const approveCourse = useApproveCourse({
    mutation: {
      onSuccess: (data) => {
        toast({ title: (data as any).isPublished ? "Course published" : "Course unpublished" });
        queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
      },
      onError: () => toast({ title: "Error", description: "Failed to update course status.", variant: "destructive" }),
    },
  });

  if (user?.role !== "admin") {
    navigate("/dashboard");
    return null;
  }

  const stats = [
    { label: "Total Users", value: statsLoading ? "—" : (dashboard?.totalUsers || 0), icon: Users, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
    { label: "Total Courses", value: statsLoading ? "—" : (dashboard?.totalCourses || 0), icon: BookOpen, color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20" },
    { label: "Total Enrollments", value: statsLoading ? "—" : (dashboard?.totalEnrollments || 0), icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-900/20" },
    { label: "Total Revenue", value: statsLoading ? "—" : `₹${Math.round(dashboard?.totalRevenue || 0).toLocaleString("en-IN")}`, icon: DollarSign, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" },
  ];

  const filteredUsers = (users as any[] | undefined)?.filter((u) =>
    !userSearch || u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredCourses = coursesData?.courses?.filter((c: any) =>
    !courseSearch || c.title.toLowerCase().includes(courseSearch.toLowerCase()) || c.instructorName?.toLowerCase().includes(courseSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border py-10 px-4">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <ShieldCheck className="w-7 h-7 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Admin Panel</h1>
            <p className="text-muted-foreground">Manage users, courses, and platform settings</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-card border border-card-border rounded-xl p-5">
              <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              {statsLoading ? (
                <Skeleton className="h-8 w-16 mb-1" />
              ) : (
                <p className="text-2xl font-bold">{value}</p>
              )}
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="users">
          <TabsList>
            <TabsTrigger value="users">Users ({usersLoading ? "…" : (users as any[])?.length || 0})</TabsTrigger>
            <TabsTrigger value="courses">Courses ({coursesLoading ? "…" : coursesData?.courses?.length || 0})</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users" className="mt-6">
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search users by name or email..."
                  className="pl-9"
                />
              </div>
            </div>

            <div className="bg-card border border-card-border rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground">User</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Role</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden sm:table-cell">Joined</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersLoading
                      ? Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i} className="border-b border-border">
                            <td className="px-4 py-3"><Skeleton className="h-4 w-36" /></td>
                            <td className="px-4 py-3"><Skeleton className="h-4 w-16" /></td>
                            <td className="px-4 py-3 hidden sm:table-cell"><Skeleton className="h-4 w-20" /></td>
                            <td className="px-4 py-3"><Skeleton className="h-4 w-16" /></td>
                            <td className="px-4 py-3 text-right"><Skeleton className="h-7 w-16 ml-auto" /></td>
                          </tr>
                        ))
                      : filteredUsers?.map((u: any) => (
                          <tr key={u.id} className="border-b border-border hover:bg-muted/30 transition-colors last:border-0">
                            <td className="px-4 py-3">
                              <div>
                                <p className="font-medium">{u.name}</p>
                                <p className="text-xs text-muted-foreground">{u.email}</p>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant="secondary" className="capitalize text-xs">{u.role}</Badge>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell text-xs">
                              {new Date(u.createdAt).toLocaleDateString("en-IN")}
                            </td>
                            <td className="px-4 py-3">
                              {u.isBlocked ? (
                                <Badge variant="destructive" className="text-xs gap-1">
                                  <XCircle className="w-3 h-3" /> Blocked
                                </Badge>
                              ) : (
                                <Badge className="bg-green-100 text-green-800 border-0 text-xs gap-1 dark:bg-green-900/30 dark:text-green-400">
                                  <CheckCircle className="w-3 h-3" /> Active
                                </Badge>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              {u.role !== "admin" && (
                                <Button
                                  variant={u.isBlocked ? "outline" : "destructive"}
                                  size="sm"
                                  className="text-xs h-7"
                                  disabled={blockUser.isPending}
                                  onClick={() => blockUser.mutate({ userId: u.id, data: { isBlocked: !u.isBlocked } })}
                                >
                                  {u.isBlocked ? "Unblock" : "Block"}
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>
              {!usersLoading && !filteredUsers?.length && (
                <div className="text-center py-8 text-muted-foreground text-sm">No users found</div>
              )}
            </div>
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses" className="mt-6">
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                  placeholder="Search courses by title or instructor..."
                  className="pl-9"
                />
              </div>
            </div>

            <div className="bg-card border border-card-border rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Course</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden sm:table-cell">Instructor</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Price</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden md:table-cell">Students</th>
                      <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coursesLoading
                      ? Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i} className="border-b border-border">
                            <td className="px-4 py-3"><Skeleton className="h-4 w-48" /></td>
                            <td className="px-4 py-3 hidden sm:table-cell"><Skeleton className="h-4 w-24" /></td>
                            <td className="px-4 py-3"><Skeleton className="h-4 w-14" /></td>
                            <td className="px-4 py-3 hidden md:table-cell"><Skeleton className="h-4 w-8" /></td>
                            <td className="px-4 py-3"><Skeleton className="h-4 w-16" /></td>
                            <td className="px-4 py-3 text-right"><Skeleton className="h-7 w-20 ml-auto" /></td>
                          </tr>
                        ))
                      : filteredCourses?.map((course: any) => (
                          <tr key={course.id} className="border-b border-border hover:bg-muted/30 transition-colors last:border-0">
                            <td className="px-4 py-3">
                              <p className="font-medium leading-snug line-clamp-2 max-w-xs">{course.title}</p>
                              <Badge variant="secondary" className="text-xs mt-0.5">{course.categoryName}</Badge>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell text-xs">{course.instructorName}</td>
                            <td className="px-4 py-3 font-semibold text-sm">
                              {course.price === 0 ? <span className="text-green-600">Free</span> : `₹${course.price.toLocaleString("en-IN")}`}
                            </td>
                            <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{course.enrollmentCount}</td>
                            <td className="px-4 py-3">
                              {course.isPublished ? (
                                <Badge className="bg-green-100 text-green-800 border-0 text-xs dark:bg-green-900/30 dark:text-green-400">Published</Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">Draft</Badge>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2 justify-end">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 w-7 p-0"
                                  onClick={() => navigate(`/courses/${course.id}`)}
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  variant={course.isPublished ? "outline" : "default"}
                                  size="sm"
                                  className="text-xs h-7"
                                  disabled={approveCourse.isPending}
                                  onClick={() => approveCourse.mutate({
                                    courseId: course.id,
                                    data: { isApproved: !course.isPublished, isPublished: !course.isPublished },
                                  })}
                                >
                                  {course.isPublished ? "Unpublish" : "Publish"}
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>
              {!coursesLoading && !filteredCourses?.length && (
                <div className="text-center py-8 text-muted-foreground text-sm">No courses found</div>
              )}
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="mt-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Category breakdown */}
              <div className="bg-card border border-card-border rounded-xl p-6">
                <h3 className="font-semibold mb-4">Courses by Category</h3>
                {statsLoading ? (
                  <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}</div>
                ) : dashboard?.categoryBreakdown?.length ? (
                  <div className="space-y-3">
                    {(dashboard.categoryBreakdown as any[]).filter(cat => cat.count > 0).map((cat) => (
                      <div key={cat.name}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="truncate mr-2">{cat.name}</span>
                          <span className="text-muted-foreground flex-shrink-0">{cat.count} courses</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{ width: `${(cat.count / (dashboard.totalCourses || 1)) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No data available</p>
                )}
              </div>

              {/* Platform overview */}
              <div className="bg-card border border-card-border rounded-xl p-6">
                <h3 className="font-semibold mb-4">Platform Overview</h3>
                {statsLoading ? (
                  <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
                ) : (
                  <div className="space-y-0 text-sm">
                    {[
                      ["Total Students", dashboard?.totalStudents || 0],
                      ["Total Instructors", dashboard?.totalInstructors || 0],
                      ["Published Courses", dashboard?.publishedCourses || 0],
                      ["Pending Approval", dashboard?.pendingApproval || 0],
                      ["Revenue This Month", `₹${Math.round(dashboard?.revenueThisMonth || 0).toLocaleString("en-IN")}`],
                      ["Total Revenue", `₹${Math.round(dashboard?.totalRevenue || 0).toLocaleString("en-IN")}`],
                    ].map(([label, value]) => (
                      <div key={String(label)} className="flex justify-between items-center py-2.5 border-b border-border last:border-0">
                        <span className="text-muted-foreground">{label}</span>
                        <span className="font-semibold">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-card border border-card-border rounded-xl p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                Recent Activity
              </h3>
              {statsLoading ? (
                <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : (dashboard?.recentEnrollments as any[])?.length ? (
                <div className="space-y-3">
                  {(dashboard!.recentEnrollments as any[]).map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                        activity.type === "completion" ? "bg-green-500" :
                        activity.type === "payment" ? "bg-purple-500" : "bg-blue-500"
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm leading-snug">{activity.message}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {new Date(activity.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No recent activity</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
