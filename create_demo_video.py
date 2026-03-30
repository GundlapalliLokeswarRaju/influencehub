#!/usr/bin/env python3
"""
Generate a simple demo video for InfluenceHub platform
Creates an MP4 video showcasing the platform features
"""

from PIL import Image, ImageDraw
import os
import struct
import math

def create_demo_video():
    """Create a simple demo video"""
    width, height = 1280, 720
    fps = 24
    duration = 10  # 10 seconds
    total_frames = fps * duration
    
    # Create output directory
    output_dir = "Frontend/public"
    os.makedirs(output_dir, exist_ok=True)
    
    # Define colors
    colors = {
        'bg': (255, 255, 255),
        'primary': (99, 102, 241),
        'accent': (255, 107, 107),
        'text': (26, 26, 46),
        'light': (245, 246, 250),
        'green': (34, 197, 94),
    }
    
    frames = []
    
    print("Generating demo video frames...")
    
    # Frame 1-2: Title slide (2 seconds = 48 frames)
    for i in range(48):
        img = Image.new('RGB', (width, height), colors['bg'])
        draw = ImageDraw.Draw(img)
        
        # Semi-transparent background effect
        fade_alpha = int((i / 48) * 255) if i > 0 else 0
        
        # Draw title
        draw.text((width//2 - 150, height//2 - 100), 
                 "InfluenceHub", 
                 fill=colors['primary'])
        
        # Draw subtitle
        draw.text((width//2 - 200, height//2 + 50), 
                 "Connect Brands with Verified Influencers", 
                 fill=colors['text'])
        
        # Draw stars
        for j in range(3):
            star_x = width//2 - 75 + (j * 50)
            draw.text((star_x, height//2 + 150), "★", fill=colors['accent'])
        
        frames.append(img)
    
    # Frame 3-4: Feature 1 - Search (2 seconds = 48 frames)
    for i in range(48):
        img = Image.new('RGB', (width, height), colors['light'])
        draw = ImageDraw.Draw(img)
        
        # Title
        draw.text((50, 40), "Step 1: Search Influencers", fill=colors['primary'])
        
        # Feature box
        draw.rectangle([100, 150, 1180, 500], outline=colors['primary'], width=3)
        draw.text((640 - 100, 300), "Filter by category, budget, followers & location", fill=colors['text'])
        
        # Progress bar
        progress = (i / 48)
        draw.rectangle([100, 600, int(100 + (width-200) * progress), 620], fill=colors['primary'])
        
        frames.append(img)
    
    # Frame 5-6: Feature 2 - Send Campaign (2 seconds = 48 frames)
    for i in range(48):
        img = Image.new('RGB', (width, height), colors['light'])
        draw = ImageDraw.Draw(img)
        
        # Title
        draw.text((50, 40), "Step 2: Send Campaign Requests", fill=colors['accent'])
        
        # Feature box
        draw.rectangle([100, 150, 1180, 500], outline=colors['accent'], width=3)
        draw.text((640 - 180, 300), "Send personalized collaboration requests to influencers", fill=colors['text'])
        
        # Progress bar
        progress = (i / 48)
        draw.rectangle([100, 600, int(100 + (width-200) * progress), 620], fill=colors['accent'])
        
        frames.append(img)
    
    # Frame 7-8: Feature 3 - Track Performance (2 seconds = 48 frames)
    for i in range(48):
        img = Image.new('RGB', (width, height), colors['light'])
        draw = ImageDraw.Draw(img)
        
        # Title
        draw.text((50, 40), "Step 3: Track Performance", fill=colors['green'])
        
        # Feature box
        draw.rectangle([100, 150, 1180, 500], outline=colors['green'], width=3)
        draw.text((640 - 120, 300), "Monitor ROI and campaign performance in real-time", fill=colors['text'])
        
        # Progress bar
        progress = (i / 48)
        draw.rectangle([100, 600, int(100 + (width-200) * progress), 620], fill=colors['green'])
        
        frames.append(img)
    
    # Frame 9-10: CTA slide (2 seconds = 48 frames)
    for i in range(48):
        img = Image.new('RGB', (width, height), colors['primary'])
        draw = ImageDraw.Draw(img)
        
        # Title
        draw.text((width//2 - 150, height//2 - 150), 
                 "Ready to Grow?", 
                 fill=(255, 255, 255))
        
        # CTA
        draw.text((width//2 - 120, height//2 + 100), 
                 "Join InfluenceHub Today", 
                 fill=(255, 255, 255))
        
        frames.append(img)
    
    # Save frames as GIF (simpler than MP4)
    gif_path = os.path.join(output_dir, "demo-video.gif")
    frames[0].save(
        gif_path,
        save_all=True,
        append_images=frames[1:],
        duration=int(1000 / fps),  # Duration per frame in milliseconds
        loop=0,
        quality=85
    )
    
    print(f"✅ Demo video created: {gif_path}")
    
    # Also try to create MP4 if imageio with ffmpeg support is available
    try:
        import imageio
        mp4_path = os.path.join(output_dir, "demo-video.mp4")
        imageio.mimsave(mp4_path, frames, fps=fps, quality=8)
        print(f"✅ Demo MP4 created: {mp4_path}")
    except:
        print("⚠️  MP4 creation skipped (imageio-ffmpeg not available)")
        print("💡 Using GIF as fallback. MP4 can be created with FFmpeg later.")

if __name__ == "__main__":
    try:
        create_demo_video()
        print("\n✨ Demo video generation complete!")
    except Exception as e:
        print(f"❌ Error creating demo video: {e}")
        print("This is optional - the demo modal will show 'Demo video will be available soon'")

