import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge, MostRequestedBadge } from '../components/ui/Badge';
import { Avatar, AvatarGroup } from '../components/ui/Avatar';
import { BentoGrid, BentoItem, BentoCard } from '../components/ui/BentoGrid';
import { 
  HiLightBulb, 
  HiShieldCheck, 
  HiLockClosed, 
  HiVideoCamera,
  HiCode,
  HiPencil,
  HiChartBar,
  HiMusicNote,
  HiTranslate,
  HiMail,
  HiPhone,
  HiLocationMarker
} from 'react-icons/hi';

export default function Landing() {
  return (
    <div className="min-h-screen bg-offwhite">
      {/* Hero Section with Glassmorphism */}
      <section className="container-custom pt-12 lg:pt-16 pb-16 lg:pb-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Hero Content */}
          <div className="animate-fade-up">
            <Badge variant="sage" size="sm" className="mb-6">
              No tuition. Just trade.
            </Badge>
            
            <h1 className="text-display-lg md:text-display-md mb-6">
              Teach what you{' '}
              <span className="text-accent-underline">know</span>
              .<br />
              Learn what you don't.
            </h1>
            
            <p className="text-body-lg text-ink/70 mb-8 max-w-xl">
              EduSwap matches you with someone who wants to learn your skill and can teach you theirs — no money
              changes hands, just knowledge.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button asChild variant="primary" size="lg">
                <Link to="/register">Start swapping skills</Link>
              </Button>
              <Button asChild variant="ghost" size="lg">
                <Link to="/marketplace">Browse mentors</Link>
              </Button>
            </div>

            {/* Social Proof */}
            <div className="mt-12 flex items-center gap-6">
              <AvatarGroup max={4}>
                <Avatar
                  src="https://i.pravatar.cc/150?img=1"
                  name="User 1"
                  size="md"
                  verified
                />
                <Avatar
                  src="https://i.pravatar.cc/150?img=2"
                  name="User 2"
                  size="md"
                />
                <Avatar
                  src="https://i.pravatar.cc/150?img=3"
                  name="User 3"
                  size="md"
                  verified
                />
                <Avatar
                  src="https://i.pravatar.cc/150?img=4"
                  name="User 4"
                  size="md"
                />
              </AvatarGroup>
              <div>
                <p className="text-sm font-semibold text-ink">2,400+ active learners</p>
                <p className="text-xs text-ink/60">Swapping skills daily</p>
              </div>
            </div>
          </div>

          {/* Hero Card - Skill Match Example */}
          <div className="animate-fade-up" style={{ animationDelay: '0.1s' }}>
            <Card variant="hero" className="p-8 relative overflow-hidden">
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
              
              <div className="relative space-y-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="label-micro text-white/80 mb-2">AI-Powered Match</p>
                    <h3 className="text-headline-md text-white font-semibold">Perfect skill swap</h3>
                  </div>
                  <Badge variant="sage" size="sm" className="bg-white/20 backdrop-blur-md">
                    91% compatibility
                  </Badge>
                </div>

                {/* User 1 */}
                <div className="glass-float p-5">
                  <div className="flex items-center gap-4 mb-3">
                    <Avatar
                      src="https://i.pravatar.cc/150?img=5"
                      name="Aditi Rao"
                      size="lg"
                      verified
                    />
                    <div>
                      <p className="font-semibold text-ink">Aditi Rao</p>
                      <p className="text-xs text-ink/60">Mumbai, India</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink/60">Teaches:</span>
                      <Badge variant="sage" size="sm">Python Development</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink/60">Wants:</span>
                      <span className="font-medium text-ink">Cyber Security</span>
                    </div>
                  </div>
                </div>

                {/* Swap Icon */}
                <div className="flex justify-center">
                  <div className="glass-float w-12 h-12 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-tomato" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                      />
                    </svg>
                  </div>
                </div>

                {/* User 2 */}
                <div className="glass-float p-5">
                  <div className="flex items-center gap-4 mb-3">
                    <Avatar
                      src="https://i.pravatar.cc/150?img=7"
                      name="Rohan Mehta"
                      size="lg"
                      verified
                    />
                    <div>
                      <p className="font-semibold text-ink">Rohan Mehta</p>
                      <p className="text-xs text-ink/60">Bangalore, India</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink/60">Teaches:</span>
                      <Badge variant="sage" size="sm">Cyber Security</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink/60">Wants:</span>
                      <span className="font-medium text-ink">Python Development</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Available Mentors Panel - "Tonight" style floating panel */}
      <section className="container-custom mb-12 lg:mb-16">
        <Card variant="float" className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-headline-md mb-1">Available mentors</h3>
              <p className="text-sm text-ink/60">Online and ready to teach right now</p>
            </div>
            <Link to="/marketplace">
              <Button variant="glass" size="sm">View all →</Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {availableMentors.map((mentor, idx) => (
              <div
                key={idx}
                className="glass-card p-4 hover:shadow-glass-lg transition-all duration-300 cursor-pointer group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <Avatar src={mentor.avatar} name={mentor.name} size="md" verified={mentor.verified} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{mentor.name}</p>
                    <p className="text-xs text-ink/60 truncate">{mentor.location}</p>
                  </div>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                </div>
                <Badge variant="sage" size="sm" className="w-full justify-center">
                  {mentor.skill}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Features in Bento Grid */}
      <section className="container-custom py-12 lg:py-16">
        <div className="text-center mb-16 animate-fade-up">
          <Badge variant="primary" size="md" className="mb-4">
            How it works
          </Badge>
          <h2 className="text-display-sm mb-4">
            Skill exchange, <span className="text-accent-underline">reimagined</span>
          </h2>
          <p className="text-body-lg text-ink/70 max-w-2xl mx-auto">
            EduSwap combines AI-powered matching with built-in trust systems to create meaningful learning exchanges
          </p>
        </div>

        <BentoGrid featured className="max-w-6xl mx-auto">
          <BentoItem size="large">
            <BentoCard variant="skill" hoverable className="h-full">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-sage flex items-center justify-center">
                  <HiLightBulb className="w-6 h-6 text-white" />
                </div>
                <MostRequestedBadge />
              </div>
              <h3 className="text-headline-md mb-3">AI-matched mentors</h3>
              <p className="text-ink/70 leading-relaxed">
                SBERT embeddings and a trained ranker find your best skill-swap partner, not just a keyword match.
                Our algorithm considers compatibility, availability, and learning styles.
              </p>
            </BentoCard>
          </BentoItem>

          <BentoItem size="medium">
            <BentoCard variant="glass" hoverable className="h-full">
              <div className="w-12 h-12 rounded-xl bg-gradient-tomato flex items-center justify-center mb-4">
                <HiShieldCheck className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-headline-md mb-3">Real accountability</h3>
              <p className="text-ink/70 leading-relaxed">
                Attendance, assignments, and quizzes gate certificate issuance — no empty completions.
              </p>
            </BentoCard>
          </BentoItem>

          <BentoItem size="medium">
            <BentoCard variant="glass" hoverable className="h-full">
              <div className="w-12 h-12 rounded-xl bg-sage flex items-center justify-center mb-4">
                <HiLockClosed className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-headline-md mb-3">Built-in trust</h3>
              <p className="text-ink/70 leading-relaxed">
                Reputation scores, verified profiles, and AI chat moderation keep exchanges safe.
              </p>
            </BentoCard>
          </BentoItem>

          <BentoItem size="large">
            <BentoCard variant="float" className="h-full">
              <div className="w-12 h-12 rounded-xl bg-gradient-sage flex items-center justify-center mb-4">
                <HiVideoCamera className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-headline-md mb-3">HD video sessions with screen share</h3>
              <p className="text-ink/70 leading-relaxed mb-4">
                LiveKit-powered video calls with crystal-clear audio, screen sharing for coding sessions, and built-in
                recording for review.
              </p>
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-sage-200 border-2 border-white" />
                  ))}
                </div>
                <span className="text-xs text-ink/60">1,200+ sessions this week</span>
              </div>
            </BentoCard>
          </BentoItem>
        </BentoGrid>
      </section>

      {/* Popular Skills */}
      <section className="container-custom py-12 lg:py-16">
        <div className="text-center mb-12">
          <h2 className="text-display-sm mb-4">
            Most <span className="text-accent-underline">requested</span> skills
          </h2>
          <p className="text-body-lg text-ink/70">Start learning what matters most</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 max-w-5xl mx-auto">
          {popularSkills.map((skill, idx) => (
            <Card
              key={idx}
              variant="skill"
              hoverable
              className="text-center"
            >
              <div className="mb-3 flex items-center justify-center">
                {skill.icon}
              </div>
              <p className="font-semibold text-sm mb-1">{skill.name}</p>
              <p className="text-xs text-ink/60">{skill.count} mentors</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container-custom py-12 lg:py-16">
        <Card variant="hero" className="p-12 lg:p-16 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-duotone-sage opacity-20" />
          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-display-md text-white mb-6">
              Ready to start your learning journey?
            </h2>
            <p className="text-body-lg text-white/90 mb-8">
              Join thousands of learners exchanging skills, growing together, and building a collaborative future.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button asChild variant="primary" size="lg" className="!bg-white !text-sage hover:!bg-white/90">
                <Link to="/register">Create free account</Link>
              </Button>
              <Button asChild variant="glass" size="lg">
                <Link to="/login">Sign in</Link>
              </Button>
            </div>
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="bg-ink text-white mt-32">
        <div className="container-custom py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div>
              <Link to="/" className="font-display text-2xl font-bold tracking-tight mb-4 block">
                Edu<span className="text-sage">Swap</span>
              </Link>
              <p className="text-white/60 text-sm mb-6">
                Trade skills, not money. Connect with mentors and learners worldwide.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                </a>
              </div>
            </div>

            {/* Product */}
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-3 text-sm text-white/60">
                <li><Link to="/marketplace" className="hover:text-white transition-colors">Browse Mentors</Link></li>
                <li><Link to="/features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link to="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-3 text-sm text-white/60">
                <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link to="/blog" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link to="/careers" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link to="/press" className="hover:text-white transition-colors">Press Kit</Link></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-3 text-sm text-white/60">
                <li className="flex items-center gap-2">
                  <HiMail className="w-4 h-4" />
                  <a href="mailto:hello@eduswap.com" className="hover:text-white transition-colors">hello@eduswap.com</a>
                </li>
                <li className="flex items-center gap-2">
                  <HiPhone className="w-4 h-4" />
                  <span>+1 (555) 123-4567</span>
                </li>
                <li className="flex items-start gap-2">
                  <HiLocationMarker className="w-4 h-4 mt-0.5" />
                  <span>123 Learning Street<br />San Francisco, CA 94105</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-white/60">
              © 2026 EduSwap. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-white/60">
              <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
              <Link to="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Sample data
const availableMentors = [
  { name: 'Priya Sharma', location: 'Delhi', skill: 'React.js', avatar: 'https://i.pravatar.cc/150?img=10', verified: true },
  { name: 'Amit Kumar', location: 'Mumbai', skill: 'Data Science', avatar: 'https://i.pravatar.cc/150?img=11', verified: true },
  { name: 'Sneha Patel', location: 'Bangalore', skill: 'UI/UX Design', avatar: 'https://i.pravatar.cc/150?img=12', verified: false },
  { name: 'Rahul Singh', location: 'Pune', skill: 'DevOps', avatar: 'https://i.pravatar.cc/150?img=13', verified: true },
];

const popularSkills = [
  { name: 'Python', icon: <HiCode className="w-10 h-10 text-sage" />, count: 342 },
  { name: 'JavaScript', icon: <HiCode className="w-10 h-10 text-tomato" />, count: 298 },
  { name: 'Design', icon: <HiPencil className="w-10 h-10 text-sage" />, count: 245 },
  { name: 'Marketing', icon: <HiChartBar className="w-10 h-10 text-tomato" />, count: 189 },
  { name: 'Music', icon: <HiMusicNote className="w-10 h-10 text-sage" />, count: 156 },
  { name: 'Languages', icon: <HiTranslate className="w-10 h-10 text-tomato" />, count: 134 },
];
