import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import ReferrerProfileCard from "./referrer-profile-card";
import { Search, Filter, TrendingUp, Award, Users, Star } from "lucide-react";
import { trackEvent } from "../lib/analytics";

interface DiscoverReferrersProps {
  onReferrerSelect: (referrerId: string) => void;
}

export default function DiscoverReferrers({ onReferrerSelect }: DiscoverReferrersProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBy, setFilterBy] = useState("all");
  const [sortBy, setSortBy] = useState("impact_score");

  // Mock data for top referrers - in real app, this would come from Firebase/API
  const topReferrers = [
    {
      id: "1",
      name: "Sarah Chen",
      email: "sarah@techcorp.com",
      photoURL: "/api/placeholder/64/64",
      jobTitle: "Senior Engineering Manager",
      company: "TechCorp",
      bio: "Passionate about helping developers find their dream roles. Specialized in fintech and AI startups.",
      reputationLevel: "legend" as const,
      impactScore: 2450,
      totalJobsPosted: 28,
      successfulPlacements: 42,
      testimonialCount: 18,
      averageRating: 4.9,
      profileViews: 1250,
      achievements: ["Career Maker", "Top Performer", "Streak Master"],
    },
    {
      id: "2", 
      name: "Rajesh Kumar",
      email: "rajesh@startup.io",
      photoURL: "/api/placeholder/64/64",
      jobTitle: "VP of Engineering",
      company: "StartupIO",
      bio: "15+ years in tech, helping bridge the gap between talent and opportunities in emerging markets.",
      reputationLevel: "expert" as const,
      impactScore: 1890,
      totalJobsPosted: 22,
      successfulPlacements: 31,
      testimonialCount: 14,
      averageRating: 4.8,
      profileViews: 980,
      achievements: ["Community Leader", "Rising Star"],
    },
    {
      id: "3",
      name: "Maria Rodriguez", 
      email: "maria@designco.com",
      photoURL: "/api/placeholder/64/64",
      jobTitle: "Design Director",
      company: "DesignCo",
      bio: "Creative leader focused on building inclusive design teams and mentoring the next generation.",
      reputationLevel: "expert" as const,
      impactScore: 1650,
      totalJobsPosted: 18,
      successfulPlacements: 26,
      testimonialCount: 12,
      averageRating: 4.7,
      profileViews: 720,
      achievements: ["Career Maker", "Community Leader"],
    }
  ];

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    trackEvent('search_referrers', 'discovery', query);
  };

  const filteredReferrers = topReferrers.filter(referrer => {
    const matchesSearch = referrer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         referrer.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         referrer.jobTitle?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterBy === "all") return matchesSearch;
    if (filterBy === "legend") return matchesSearch && referrer.reputationLevel === "legend";
    if (filterBy === "expert") return matchesSearch && referrer.reputationLevel === "expert";
    if (filterBy === "high_impact") return matchesSearch && referrer.impactScore > 2000;
    
    return matchesSearch;
  });

  const sortedReferrers = [...filteredReferrers].sort((a, b) => {
    switch (sortBy) {
      case "impact_score":
        return b.impactScore - a.impactScore;
      case "placements":
        return b.successfulPlacements - a.successfulPlacements;
      case "rating":
        return b.averageRating - a.averageRating;
      case "recent":
        return b.profileViews - a.profileViews; // Using views as proxy for recent activity
      default:
        return 0;
    }
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-gray-900">Discover Top Referrers</h2>
        <p className="text-gray-600">Connect with industry professionals who are actively helping careers grow</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="text-center p-4">
          <Users className="h-6 w-6 mx-auto text-blue-600 mb-2" />
          <div className="text-xl font-bold">245+</div>
          <div className="text-xs text-gray-600">Active Referrers</div>
        </Card>
        <Card className="text-center p-4">
          <Award className="h-6 w-6 mx-auto text-green-600 mb-2" />
          <div className="text-xl font-bold">1,230+</div>
          <div className="text-xs text-gray-600">Successful Placements</div>
        </Card>
        <Card className="text-center p-4">
          <Star className="h-6 w-6 mx-auto text-yellow-600 mb-2" />
          <div className="text-xl font-bold">4.8</div>
          <div className="text-xs text-gray-600">Average Rating</div>
        </Card>
        <Card className="text-center p-4">
          <TrendingUp className="h-6 w-6 mx-auto text-purple-600 mb-2" />
          <div className="text-xl font-bold">89%</div>
          <div className="text-xs text-gray-600">Success Rate</div>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name, company, or role..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={filterBy} onValueChange={setFilterBy}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Referrers</SelectItem>
                  <SelectItem value="legend">Legends Only</SelectItem>
                  <SelectItem value="expert">Experts</SelectItem>
                  <SelectItem value="high_impact">High Impact</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="impact_score">Impact Score</SelectItem>
                  <SelectItem value="placements">Placements</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                  <SelectItem value="recent">Most Active</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">
            {sortedReferrers.length} Referrer{sortedReferrers.length !== 1 ? 's' : ''} Found
          </h3>
          {filterBy !== "all" && (
            <Badge variant="outline" className="flex items-center gap-1">
              <Filter className="h-3 w-3" />
              {filterBy.replace("_", " ")}
            </Badge>
          )}
        </div>

        {sortedReferrers.length === 0 ? (
          <Card className="text-center py-8">
            <CardContent>
              <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No referrers found</h3>
              <p className="text-gray-600">Try adjusting your search or filters</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedReferrers.map((referrer) => (
              <ReferrerProfileCard
                key={referrer.id}
                referrer={referrer}
                onViewProfile={onReferrerSelect}
              />
            ))}
          </div>
        )}
      </div>

      {/* Load More */}
      {sortedReferrers.length > 0 && (
        <div className="text-center">
          <Button variant="outline">
            Load More Referrers
          </Button>
        </div>
      )}
    </div>
  );
}