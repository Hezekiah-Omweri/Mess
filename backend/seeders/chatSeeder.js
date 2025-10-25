import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/user.model.js';
import Chat from '../models/chat.model.js';
import Message from '../models/message.model.js';
import Moment from '../models/moment.model.js';

dotenv.config(); // Automatically finds the .env file in the current directory

// Set default MONGO_URI if not provided
if (!process.env.MONGO_URI) {
  process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/myMessengerApp';
}

connectDB();

const seedChats = async () => {
  try {
    await Chat.deleteMany();
    await User.deleteMany();
    await Message.deleteMany();
    await Moment.deleteMany();

    console.log('Existing data cleared!');

    const usersData = [
      // --- Core Users ---
      { name: 'Alice Admin', username: 'alice_admin', email: 'alice@example.com', phone: '1112223333', country: 'Kenya', password: 'password123', avatar: 'https://i.pravatar.cc/150?u=alice', role: 'admin' },
      { name: 'Bob Creator', username: 'bob_creator', email: 'bob@example.com', phone: '2223334444', country: 'USA', password: 'password123', avatar: 'https://i.pravatar.cc/150?u=bob', role: 'creator' },
      { name: 'Charlie User', username: 'charlie_user', email: 'charlie@example.com', phone: '3334445555', country: 'USA', password: 'password123', avatar: 'https://i.pravatar.cc/150?u=charlie', role: 'user' },
      // --- Moment Creators ---
      { name: 'Sarah Creative', username: 'sarah_creative', email: 'sarah@example.com', phone: '4445556666', country: 'Kenya', password: 'password123', avatar: 'https://i.pravatar.cc/150?u=sarah', role: 'creator', verified: true },
      { name: 'Tech Mike', username: 'tech_mike', email: 'mike@example.com', phone: '5556667777', country: 'Nigeria', password: 'password123', avatar: 'https://i.pravatar.cc/150?u=mike', role: 'creator' },
      { name: 'Wanjiru\'s Kitchen', username: 'wanjiru_kitchen', email: 'wanjiru@example.com', phone: '6667778888', country: 'Kenya', password: 'password123', avatar: 'https://i.pravatar.cc/150?u=wanjiru', role: 'creator', verified: true },
      // --- Regular Users for Chat ---
      { name: 'David Lee', username: 'david_lee', email: 'david@example.com', phone: '7778889999', country: 'USA', password: 'password123', avatar: 'https://i.pravatar.cc/150?u=david', role: 'user' },
      { name: 'Emily White', username: 'emily_white', email: 'emily@example.com', phone: '8889990000', country: 'Canada', password: 'password123', avatar: 'https://i.pravatar.cc/150?u=emily', role: 'user' },
      { name: 'Frank Green', username: 'frank_green', email: 'frank@example.com', phone: '9990001111', country: 'UK', password: 'password123', avatar: 'https://i.pravatar.cc/150?u=frank', role: 'user' },
    ];

    // Use User.create in a loop to ensure pre-save hooks (for password hashing) are triggered.
    const users = await Promise.all(
      usersData.map(userData => User.create(userData))
    );

    console.log('Sample users created!');

    const [alice, bob, charlie, sarah, techmike, wanjiru, david, emily, frank] = users;

    const chats = await Chat.insertMany([
      {
        isGroupChat: false,
        chatName: 'Alice and Bob', // For backend reference, frontend logic will override display name
        users: [alice._id, bob._id],
      },
      {
        isGroupChat: false,
        chatName: 'Alice and Charlie', // For backend reference
        users: [alice._id, charlie._id],
      },
      {
        chatName: "Group Chat 1",
        isGroupChat: true,
        users: [alice._id, bob._id, charlie._id, david._id],
        groupAdmin: alice._id,
      },
      {
        chatName: "Group Chat 2",
        isGroupChat: true,
        users: [sarah._id, techmike._id, wanjiru._id, emily._id, frank._id],
        groupAdmin: sarah._id,
      },
    ]);

    console.log('Sample chats created!');

    // --- ADD MOCK MOMENTS WITH LOCAL VIDEO URLS ---
    await Moment.insertMany([
      {
        creator: sarah._id,
        media: {
          type: 'video',
          url: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120336/dance_dancegenre_viral_duet_dancemusic_youtubeshorts_funny_dancegenre_walusimbinicky_-_Walusimbi_Nicky_1080p_h264_zurt1y.mp4',
          thumbnailUrl: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120336/dance_dancegenre_viral_duet_dancemusic_youtubeshorts_funny_dancegenre_walusimbinicky_-_Walusimbi_Nicky_1080p_h264_zurt1y.jpg',
        },
        caption: 'Loving the new Ankara styles! #Fashion #Ankara',
        likes: [techmike._id, wanjiru._id],
      },
      {
        creator: techmike._id,
        media: {
          type: 'video',
          url: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120329/viral_funny_bts_pool_water_funnypictures_trending_trendingshorts_viralvideo_bts_-_Owondo_Tv_Fun_720p_h264_rid4pr.mp4',
          thumbnailUrl: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120329/viral_funny_bts_pool_water_funnypictures_trending_trendingshorts_viralvideo_bts_-_Owondo_Tv_Fun_720p_h264_rid4pr.jpg',
        },
        caption: 'Unboxing the latest gadget. This thing is a beast! 💻 #Tech #Unboxing',
        likes: [sarah._id, david._id],
      },
      {
        creator: wanjiru._id,
        media: {
          type: 'video',
          url: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120329/viral_funny_bts_pool_water_funnypictures_trending_trendingshorts_viralvideo_bts_-_Owondo_Tv_Fun_720p_h264_rid4pr.mp4',
          thumbnailUrl: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120329/viral_funny_bts_pool_water_funnypictures_trending_trendingshorts_viralvideo_bts_-_Owondo_Tv_Fun_720p_h264_rid4pr.jpg',
        },
        caption: 'My secret recipe for the perfect stew! 🍲 #Foodie #KenyanCuisine',
        likes: [emily._id, frank._id],
      },
      {
        creator: wanjiru._id,
        media: {
          type: 'video',
          url: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120336/dance_dancegenre_viral_duet_dancemusic_youtubeshorts_funny_dancegenre_walusimbinicky_-_Walusimbi_Nicky_1080p_h264_zurt1y.mp4',
          thumbnailUrl: 'https://res.cloudinary.com/dh0zz9blx/video/upload/v1759120336/dance_dancegenre_viral_duet_dancemusic_youtubeshorts_funny_dancegenre_walusimbinicky_-_Walusimbi_Nicky_1080p_h264_zurt1y.jpg',
        },
        caption: 'Just exploring the city. #Travel #Adventure',
        likes: [alice._id],
      },
    ]);
    console.log('Sample moments created!');

    // Add messages to the first chat (Alice & Bob)
    const chat1 = await Chat.findOne({ users: { $all: [alice._id, bob._id] }, isGroupChat: false });
    await Message.insertMany([
      { sender: alice._id, content: 'Hi Bob!', chat: chat1?._id },
      { sender: bob._id, content: 'Hey Alice, how are you?', chat: chat1?._id },
      { sender: alice._id, content: 'I am good, thanks! How about you?', chat: chat1?._id },
      { sender: bob._id, content: 'Doing well, just working on some projects.', chat: chat1?._id },
      { sender: alice._id, content: 'That sounds interesting! What kind of projects?', chat: chat1?._id },
      { sender: bob._id, content: 'Mostly web development stuff. Building a chat app actually.', chat: chat1?._id },
      { sender: alice._id, content: 'Oh cool! I love chat apps. They make communication so much easier.', chat: chat1?._id },
      { sender: bob._id, content: 'Yeah, definitely. This one has real-time messaging with Socket.IO.', chat: chat1?._id },
      { sender: alice._id, content: 'Nice! I\'ve been learning about that. How\'s the progress?', chat: chat1?._id },
      { sender: bob._id, content: 'Going well, but there are always challenges with real-time features.', chat: chat1?._id },
      { sender: alice._id, content: 'I can imagine. Real-time stuff can be tricky with state management and connection handling.', chat: chat1?._id },
      { sender: bob._id, content: 'Exactly! Especially when dealing with multiple users and message persistence.', chat: chat1?._id },
      { sender: alice._id, content: 'Have you considered using Redux or Context API for state management?', chat: chat1?._id },
      { sender: bob._id, content: 'We\'re using Context API for now, but might switch to Redux if it gets more complex.', chat: chat1?._id },
      { sender: alice._id, content: 'Good choice. Context is simpler for smaller apps.', chat: chat1?._id },
    ]);

    // Add messages to the second chat (Alice & Charlie)
    const chat2 = await Chat.findOne({ users: { $all: [alice._id, charlie._id] }, isGroupChat: false });
    await Message.insertMany([
      { sender: alice._id, content: 'Hey Charlie!', chat: chat2?._id },
      { sender: charlie._id, content: 'Hi Alice! Long time no chat.', chat: chat2?._id },
      { sender: alice._id, content: 'Yeah, been busy with work. How have you been?', chat: chat2?._id },
      { sender: charlie._id, content: 'Pretty good. Just finished a big project at work. It was quite challenging but rewarding.', chat: chat2?._id },
      { sender: alice._id, content: 'Congratulations! What was the project about?', chat: chat2?._id },
      { sender: charlie._id, content: 'It was a full-stack e-commerce platform with payment integration, user authentication, and admin dashboard. Took about 3 months to complete.', chat: chat2?._id },
      { sender: alice._id, content: 'Wow, that sounds comprehensive! Did you use any specific tech stack?', chat: chat2?._id },
      { sender: charlie._id, content: 'Yes, MERN stack - MongoDB, Express, React, Node.js. Also integrated Stripe for payments and used JWT for auth.', chat: chat2?._id },
      { sender: alice._id, content: 'Impressive! I\'ve been working on similar stuff. How did you handle the payment security?', chat: chat2?._id },
      { sender: charlie._id, content: 'We followed PCI compliance guidelines and used Stripe\'s secure checkout. Also implemented proper error handling and logging.', chat: chat2?._id },
      { sender: alice._id, content: 'Smart approach. Security is crucial for e-commerce.', chat: chat2?._id },
      { sender: charlie._id, content: 'Absolutely. One of the biggest challenges was handling concurrent users and preventing race conditions during checkout.', chat: chat2?._id },
      { sender: alice._id, content: 'I bet! Did you use any specific patterns for that?', chat: chat2?._id },
      { sender: charlie._id, content: 'We used database transactions and optimistic locking. Also implemented proper session management.', chat: chat2?._id },
      { sender: alice._id, content: 'Great solutions. Sounds like a really solid project.', chat: chat2?._id },
      { sender: charlie._id, content: 'Thanks! The client was very happy with the result. Now I\'m taking a short break before starting the next one.', chat: chat2?._id },
      { sender: alice._id, content: 'You deserve it! Enjoy your break.', chat: chat2?._id },
      { sender: charlie._id, content: 'Thanks! What about you? Any exciting projects coming up?', chat: chat2?._id },
      { sender: alice._id, content: 'Actually, I\'m working on a social media platform with live streaming features. It\'s quite ambitious.', chat: chat2?._id },
      { sender: charlie._id, content: 'That sounds awesome! Live streaming adds a whole new layer of complexity.', chat: chat2?._id },
    ]);

    // Add messages to the group chat
    const groupChat1 = await Chat.findOne({ chatName: 'Group Chat 1' });
    await Message.insertMany([
      { sender: alice._id, content: 'Hey everyone! How\'s everyone doing today?', chat: groupChat1?._id },
      { sender: bob._id, content: 'Hi Alice! I\'m doing great, just finished a coding session.', chat: groupChat1?._id },
      { sender: charlie._id, content: 'Hello! I\'m good too. Working on some design stuff.', chat: groupChat1?._id },
      { sender: alice._id, content: 'Nice! What are you working on, Bob?', chat: groupChat1?._id },
      { sender: bob._id, content: 'Just debugging some API endpoints. Having some issues with CORS.', chat: groupChat1?._id },
      { sender: charlie._id, content: 'CORS can be a pain. Have you tried updating the headers?', chat: groupChat1?._id },
      { sender: bob._id, content: 'Yeah, I did. But it\'s still blocking requests from the frontend.', chat: groupChat1?._id },
      { sender: alice._id, content: 'Make sure your origin matches exactly. Sometimes it\'s case-sensitive or has trailing slashes.', chat: groupChat1?._id },
      { sender: bob._id, content: 'Good point! Let me check that.', chat: groupChat1?._id },
      { sender: charlie._id, content: 'Also, if you\'re using Socket.IO, the CORS config is separate from Express.', chat: groupChat1?._id },
      { sender: alice._id, content: 'Exactly! I had the same issue last week.', chat: groupChat1?._id },
      { sender: bob._id, content: 'Thanks for the tips! I\'ll try that.', chat: groupChat1?._id },
      { sender: charlie._id, content: 'No problem. Let us know if you need more help.', chat: groupChat1?._id },
      { sender: alice._id, content: 'Anyone up for a quick coffee break discussion?', chat: groupChat1?._id },
      { sender: bob._id, content: 'I\'m in! Coffee sounds perfect right now.', chat: groupChat1?._id },
      { sender: charlie._id, content: 'Count me in too!', chat: groupChat1?._id },
    ]);

    // Update latestMessage for all chats
    const allChats = await Chat.find();
    for (const chat of allChats) {
      const latestMessage = await Message.findOne({ chat: chat._id }).sort({ createdAt: -1 });
      if (latestMessage) {
        chat.latestMessage = latestMessage._id;
        await chat.save();
      }
    }

    console.log('Sample messages created and chats updated!');

    process.exit();
  } catch (error) {
    console.error(`Error seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedChats();