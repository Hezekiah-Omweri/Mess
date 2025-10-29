import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/user.model.js';
import Moment from '../models/moment.model.js';
import Comment from '../models/comment.model.js';

dotenv.config(); // Automatically finds the .env file in the current directory

if (!process.env.MONGO_URI) {
  process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/myMessengerApp';
}

connectDB();

const seedMoments = async () => {
  try {
    await Moment.deleteMany();
    await Comment.deleteMany();
    console.log('Existing moments and comments data cleared!');

    // Ensure users exist or create them if necessary for moment creators
    const users = await User.find({});
    let sarah = users.find(user => user.username === 'sarah.creative');
    let techmike = users.find(user => user.username === 'techmike');
    let wanjiru = users.find(user => user.username === 'wanjiruskitchen');

    if (!sarah) {
      sarah = await User.create({
        _id: '652a7b1c8e1d3f4a5b6c7d91',
        name: 'Sarah Johnson',
        username: 'sarah.creative',
        email: 'sarah@example.com',
        phone: '1111111111',
        country: 'USA',
        password: 'password123',
        avatar: 'https://i.pravatar.cc/150?u=sarah.creative',
        role: 'creator',
      });
    }
    if (!techmike) {
      techmike = await User.create({
        _id: '652a7b1c8e1d3f4a5b6c7d92',
        name: 'Tech Mike',
        username: 'techmike',
        email: 'mike@example.com',
        phone: '2222222222',
        country: 'USA',
        password: 'password123',
        avatar: 'https://i.pravatar.cc/150?u=techmike',
        role: 'creator',
      });
    }
    if (!wanjiru) {
      wanjiru = await User.create({
        _id: '652a7b1c8e1d3f4a5b6c7d93',
        name: 'Wanjiru\'s Kitchen',
        username: 'wanjiruskitchen',
        email: 'wanjiru@example.com',
        phone: '3333333333',
        country: 'USA',
        password: 'password123',
        avatar: 'https://i.pravatar.cc/150?u=wanjiru',
        role: 'creator',
      });
    }

    const momentsData = [
      {
        _id: '652a7b1c8e1d3f4a5b6c7d8e',
        creator: sarah._id,
        media: {
          url: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120336/dance_dancegenre_viral_duet_dancemusic_youtubeshorts_funny_dancegenre_walusimbinicky_-_Walusimbi_Nicky_1080p_h264_zurt1y.mp4',
          thumbnailUrl: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120336/dance_dancegenre_viral_duet_dancemusic_youtubeshorts_funny_dancegenre_walusimbinicky_-_Walusimbi_Nicky_1080p_h264_zurt1y.jpg',
          type: 'video',
        },
        content: 'Explore our vibrant new Ankara collection! Each piece tells a unique story of African heritage and modern style. Which design captures your heart the most? Share your favorite in the comments! 💖 #AnkaraFashion #AfricanPrint #NewCollection #Style',
        hashtags: ['#AnkaraFashion', '#AfricanPrint'],
        likes: [techmike._id, wanjiru._id],
        products: [
          { _id: '652a7b1c8e1d3f4a5b6c7d94', name: 'Ankara Print Dress', price: 4500, image: 'https://picsum.photos/seed/dress/200/350', description: 'Beautiful high-low ankara dress.' },
          { _id: '652a7b1c8e1d3f4a5b6c7d95', name: 'Beaded Necklace', price: 1200, image: 'https://picsum.photos/seed/necklace/200/350', description: 'Handmade Maasai beaded necklace.' },
        ],
      },
      {
        _id: '652a7b1c8e1d3f4a5b6c7d8f',
        creator: techmike._id,
        media: {
          url: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120336/dance_dancegenre_viral_duet_dancemusic_youtubeshorts_funny_dancegenre_walusimbinicky_-_Walusimbi_Nicky_1080p_h264_zurt1y.mp4',
          thumbnailUrl: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120336/dance_dancegenre_viral_duet_dancemusic_youtubeshorts_funny_dancegenre_walusimbinicky_-_Walusimbi_Nicky_1080p_h264_zurt1y.jpg',
          type: 'video',
        },
        content: 'Just unboxed the ultimate mechanical keyboard! 🎧 The satisfying clicks and customizable RGB lighting are a dream for any tech enthusiast or gamer. Dive into the world of premium typing and gaming with me! #Tech #GamingSetup #MechanicalKeyboard #Unboxing',
        hashtags: ['#Tech', '#GamingSetup'],
        likes: [sarah._id],
        products: [
          { _id: '652a7b1c8e1d3f4a5b6c7d96', name: 'RGB Mechanical Keyboard', price: 8000, image: 'https://picsum.photos/seed/keyboard/200/350', description: 'Clicky keys and customizable RGB.' },
        ],
      },
      {
        _id: '652a7b1c8e1d3f4a5b6c7d90',
        creator: wanjiru._id,
        media: {
          url: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120329/viral_funny_bts_pool_water_funnypictures_trending_trendingshorts_viralvideo_bts_-_Owondo_Tv_Fun_720p_h264_rid4pr.mp4',
          thumbnailUrl: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120329/viral_funny_bts_pool_water_funnypictures_trending_trendingshorts_viralvideo_bts_-_Owondo_Tv_Fun_720p_h264_rid4pr.jpg',
          type: 'video',
        },
        content: 'Whip up a hearty Kenyan beef stew with my secret blend of spices! 🍲 This comforting dish is perfect for a family meal. Get ready to tantalize your taste buds with authentic flavors! #KenyanCuisine #Foodie #BeefStew #Recipe',
        hashtags: ['#KenyanCuisine', '#Foodie'],
        likes: [sarah._id, techmike._id],
        products: [
          { _id: '652a7b1c8e1d3f4a5b6c7d97', name: 'Spice Mix', price: 500, image: 'https://picsum.photos/seed/spices/200/350', description: 'Our secret family spice mix.' },
        ],
      },
    ];

    const moments = await Moment.insertMany(momentsData);
    console.log('Sample moments created!');

    // Add some sample comments
    const moment1 = moments.find(m => m._id.toString() === '652a7b1c8e1d3f4a5b6c7d8e');
    const moment2 = moments.find(m => m._id.toString() === '652a7b1c8e1d3f4a5b6c7d8f');

    if (moment1 && sarah) {
      await Comment.insertMany([
        { commenter: sarah._id, moment: moment1._id, content: 'This is a great moment!' },
        { commenter: techmike._id, moment: moment1._id, content: 'Awesome content!' },
      ]);
    }

    if (moment2 && techmike) {
      await Comment.insertMany([
        { commenter: wanjiru._id, moment: moment2._id, content: 'Very informative!' },
      ]);
    }
    console.log('Sample comments created!');

    process.exit();
  } catch (error) {
    console.error(`Error seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedMoments();