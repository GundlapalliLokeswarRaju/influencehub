export interface Post {
  id: string;
  image: string;
  likes: number;
  comments: number;
}

export interface Influencer {
  id: string;
  username: string;
  name: string;
  avatar: string;
  followers: number;
  followersDisplay: string;
  category: string;
  location: string;
  engagementRate: number;
  pricePerPost: number;
  bio: string;
  posts: Post[];
}

export const influencers: Influencer[] = [
  {
    id: "1",
    username: "@priya_eats",
    name: "Priya Sharma",
    avatar: "https://images.unsplash.com/photo-1613498382159-0972b7b4c9f1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    followers: 120000,
    followersDisplay: "120K",
    category: "Food",
    location: "Hyderabad",
    engagementRate: 4.5,
    pricePerPost: 5000,
    bio: "Food blogger sharing authentic restaurant reviews, street food discoveries, and easy home recipes. Passionate about celebrating Indian cuisine in all its diversity. Partnered with 50+ restaurants across Hyderabad.",
    posts: [
      { id: "p1", image: "https://images.unsplash.com/photo-1542986151-13ecf8e0453e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 4200, comments: 183 },
      { id: "p2", image: "https://images.unsplash.com/photo-1739986908527-cef1d0d303c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 5800, comments: 241 },
      { id: "p3", image: "https://images.unsplash.com/photo-1763168555657-00921f695ffd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 3900, comments: 156 },
      { id: "p4", image: "https://images.unsplash.com/photo-1542986151-13ecf8e0453e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 6100, comments: 298 },
      { id: "p5", image: "https://images.unsplash.com/photo-1739986908527-cef1d0d303c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 4700, comments: 201 },
      { id: "p6", image: "https://images.unsplash.com/photo-1763168555657-00921f695ffd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 5200, comments: 219 },
    ],
  },
  {
    id: "2",
    username: "@fitarjun",
    name: "Arjun Mehta",
    avatar: "https://images.unsplash.com/photo-1758599879795-536d5f203de9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    followers: 85000,
    followersDisplay: "85K",
    category: "Fitness",
    location: "Mumbai",
    engagementRate: 5.2,
    pricePerPost: 4000,
    bio: "Certified personal trainer and fitness influencer helping people transform their lives through consistent workouts and balanced nutrition. NASM certified, 6+ years in the industry.",
    posts: [
      { id: "p1", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 3900, comments: 142 },
      { id: "p2", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 4800, comments: 198 },
      { id: "p3", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 5200, comments: 234 },
      { id: "p4", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 3600, comments: 119 },
      { id: "p5", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 4400, comments: 167 },
      { id: "p6", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 5600, comments: 278 },
    ],
  },
  {
    id: "3",
    username: "@ananya_style",
    name: "Ananya Singh",
    avatar: "https://images.unsplash.com/photo-1608973043677-52ed69345a49?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    followers: 250000,
    followersDisplay: "250K",
    category: "Fashion",
    location: "Delhi",
    engagementRate: 3.8,
    pricePerPost: 12000,
    bio: "Fashion forward and trend-setter based in Delhi. Collaborating with premium Indian and international brands. Featured in Vogue India, Elle, and Harper's Bazaar. Style is a way to say who you are without speaking.",
    posts: [
      { id: "p1", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 8900, comments: 412 },
      { id: "p2", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 11200, comments: 589 },
      { id: "p3", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 9600, comments: 445 },
      { id: "p4", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 10500, comments: 523 },
      { id: "p5", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 7800, comments: 367 },
      { id: "p6", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 12300, comments: 634 },
    ],
  },
  {
    id: "4",
    username: "@rahul_wanders",
    name: "Rahul Verma",
    avatar: "https://images.unsplash.com/photo-1682616323647-5814207b8650?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    followers: 190000,
    followersDisplay: "190K",
    category: "Travel",
    location: "Bangalore",
    engagementRate: 4.1,
    pricePerPost: 9000,
    bio: "Travel enthusiast and adventure photographer documenting the world's most breathtaking destinations. Visited 35+ countries. Telling stories through lens and words to inspire wanderlust in everyone.",
    posts: [
      { id: "p1", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 7200, comments: 321 },
      { id: "p2", image: "https://images.unsplash.com/photo-1542986151-13ecf8e0453e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 8800, comments: 402 },
      { id: "p3", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 6500, comments: 287 },
      { id: "p4", image: "https://images.unsplash.com/photo-1542986151-13ecf8e0453e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 9300, comments: 456 },
      { id: "p5", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 7900, comments: 368 },
      { id: "p6", image: "https://images.unsplash.com/photo-1542986151-13ecf8e0453e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 8200, comments: 391 },
    ],
  },
  {
    id: "5",
    username: "@kavya_beauty",
    name: "Kavya Nair",
    avatar: "https://images.unsplash.com/photo-1573977465324-055ebffcb159?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    followers: 310000,
    followersDisplay: "310K",
    category: "Beauty",
    location: "Chennai",
    engagementRate: 5.6,
    pricePerPost: 15000,
    bio: "Beauty & skincare enthusiast sharing honest reviews, tutorials and tips. Certified makeup artist with 8 years of experience. Focused on promoting inclusive beauty for all skin tones.",
    posts: [
      { id: "p1", image: "https://images.unsplash.com/photo-1573977465324-055ebffcb159?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 14200, comments: 723 },
      { id: "p2", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 18600, comments: 912 },
      { id: "p3", image: "https://images.unsplash.com/photo-1573977465324-055ebffcb159?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 12800, comments: 654 },
      { id: "p4", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 16500, comments: 834 },
      { id: "p5", image: "https://images.unsplash.com/photo-1573977465324-055ebffcb159?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 19800, comments: 987 },
      { id: "p6", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 15200, comments: 768 },
    ],
  },
  {
    id: "6",
    username: "@vikram_tech",
    name: "Vikram Patel",
    avatar: "https://images.unsplash.com/photo-1721676743809-7a2d672e5cdf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    followers: 75000,
    followersDisplay: "75K",
    category: "Technology",
    location: "Pune",
    engagementRate: 6.2,
    pricePerPost: 3500,
    bio: "Tech reviewer and gadget enthusiast covering the latest smartphones, laptops and wearables. Software engineer by day, tech YouTuber by passion. Helping you make smarter buying decisions.",
    posts: [
      { id: "p1", image: "https://images.unsplash.com/photo-1763168555657-00921f695ffd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 3800, comments: 198 },
      { id: "p2", image: "https://images.unsplash.com/photo-1739986908527-cef1d0d303c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 5200, comments: 267 },
      { id: "p3", image: "https://images.unsplash.com/photo-1763168555657-00921f695ffd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 4600, comments: 234 },
      { id: "p4", image: "https://images.unsplash.com/photo-1739986908527-cef1d0d303c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 3200, comments: 156 },
      { id: "p5", image: "https://images.unsplash.com/photo-1763168555657-00921f695ffd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 4900, comments: 245 },
      { id: "p6", image: "https://images.unsplash.com/photo-1739986908527-cef1d0d303c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 5600, comments: 289 },
    ],
  },
  {
    id: "7",
    username: "@shreya_living",
    name: "Shreya Gupta",
    avatar: "https://images.unsplash.com/photo-1758273239228-04a19ba5a1b3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    followers: 145000,
    followersDisplay: "145K",
    category: "Lifestyle",
    location: "Kolkata",
    engagementRate: 4.8,
    pricePerPost: 7000,
    bio: "Lifestyle curator sharing everyday moments of joy — home decor, wellness routines, city guides and more. Building a community around mindful, intentional living.",
    posts: [
      { id: "p1", image: "https://images.unsplash.com/photo-1758273239228-04a19ba5a1b3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 5900, comments: 278 },
      { id: "p2", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 7800, comments: 362 },
      { id: "p3", image: "https://images.unsplash.com/photo-1542986151-13ecf8e0453e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 6400, comments: 301 },
      { id: "p4", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 8200, comments: 389 },
      { id: "p5", image: "https://images.unsplash.com/photo-1763168555657-00921f695ffd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 5600, comments: 256 },
      { id: "p6", image: "https://images.unsplash.com/photo-1739986908527-cef1d0d303c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 7100, comments: 334 },
    ],
  },
  {
    id: "8",
    username: "@deepika_artsy",
    name: "Deepika Roy",
    avatar: "https://images.unsplash.com/photo-1613498382159-0972b7b4c9f1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    followers: 68000,
    followersDisplay: "68K",
    category: "Art & Design",
    location: "Mumbai",
    engagementRate: 7.1,
    pricePerPost: 3000,
    bio: "Visual artist and illustrator turning everyday experiences into vibrant art. Creating original artwork, prints, and digital illustrations. Available for brand collaborations and custom commissions.",
    posts: [
      { id: "p1", image: "https://images.unsplash.com/photo-1739986908527-cef1d0d303c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 4200, comments: 287 },
      { id: "p2", image: "https://images.unsplash.com/photo-1763168555657-00921f695ffd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 5600, comments: 345 },
      { id: "p3", image: "https://images.unsplash.com/photo-1542986151-13ecf8e0453e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 3900, comments: 234 },
      { id: "p4", image: "https://images.unsplash.com/photo-1739986908527-cef1d0d303c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 4700, comments: 312 },
      { id: "p5", image: "https://images.unsplash.com/photo-1763168555657-00921f695ffd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 6100, comments: 401 },
      { id: "p6", image: "https://images.unsplash.com/photo-1542986151-13ecf8e0453e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 5300, comments: 367 },
    ],
  },
  {
    id: "9",
    username: "@amit_sports",
    name: "Amit Kumar",
    avatar: "https://images.unsplash.com/photo-1682616323647-5814207b8650?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400",
    followers: 95000,
    followersDisplay: "95K",
    category: "Sports",
    location: "Hyderabad",
    engagementRate: 5.0,
    pricePerPost: 4500,
    bio: "Sports blogger and cricket enthusiast covering IPL, international cricket and grassroots sports in India. Former college-level cricketer passionate about promoting sports culture.",
    posts: [
      { id: "p1", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 4100, comments: 201 },
      { id: "p2", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 5700, comments: 278 },
      { id: "p3", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 4800, comments: 234 },
      { id: "p4", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 3900, comments: 189 },
      { id: "p5", image: "https://images.unsplash.com/photo-1656740978179-91ed1b1e745b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 6300, comments: 312 },
      { id: "p6", image: "https://images.unsplash.com/photo-1698600875207-bbaacd0e55ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400", likes: 5100, comments: 256 },
    ],
  },
];

export const categories = ["All", "Food", "Fitness", "Fashion", "Travel", "Beauty", "Technology", "Lifestyle", "Art & Design", "Sports"];
export const locations = ["All", "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune"];
export const followerRanges = ["All", "Under 50K", "50K - 100K", "100K - 500K", "500K+"];
export const budgetRanges = ["All", "Under ₹5000", "₹5000 - ₹10000", "₹10000 - ₹20000", "₹20000+"];
