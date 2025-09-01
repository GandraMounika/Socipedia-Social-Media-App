// controllers/users.js
import User from "../models/User.js";
import { users, posts } from "../data/index.js";
import Post from "../models/Post.js";

/* READ */
export const getUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

export const getUserFriends = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    const friends = await Promise.all(
      (user?.friends || []).map((fid) => User.findById(fid))
    );

    const formattedFriends = friends.map(
      ({ _id, firstName, lastName, occupation, location, picturePath }) => ({
        _id,
        firstName,
        lastName,
        occupation,
        location,
        picturePath,
      })
    );

    res.status(200).json(formattedFriends);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

/* UPDATE */
export const addRemoveFriend = async (req, res) => {
  try {
    const { id, friendId } = req.params;
    if (id === friendId) {
      return res.status(400).json({ message: "You cannot add yourself as a friend" });
    }

    const user = await User.findById(id);
    const friend = await User.findById(friendId);
    if (!user || !friend) return res.status(404).json({ message: "User not found" });

    if (user.friends.includes(friendId)) {
      user.friends = user.friends.filter((fid) => fid.toString() !== friendId.toString());
      friend.friends = friend.friends.filter((fid) => fid.toString() !== id.toString());
    } else {
      user.friends.push(friendId);
      friend.friends.push(id);
    }

    await user.save();
    await friend.save();

    const friends = await Promise.all(user.friends.map((fid) => User.findById(fid)));
    const formattedFriends = friends.map(
      ({ _id, firstName, lastName, occupation, location, picturePath }) => ({
        _id,
        firstName,
        lastName,
        occupation,
        location,
        picturePath,
      })
    );

    res.status(200).json(formattedFriends);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

/* POPULATE FOR DEV */
export const popUser = async (_req, res) => {
  try {
    await Promise.all(users.map((u) => new User(u).save()));
    res.status(200).json({ message: "Users added" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const popPosts = async (_req, res) => {
  try {
    await Promise.all(posts.map((p) => new Post(p).save()));
    res.status(200).json({ message: "Posts added" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* SOCIAL LINKS — update  */
export const updateSocialLinks = async (req, res) => {
  try {
    const { id } = req.params;
    const { twitter, linkedin } = req.body;

    console.log("Incoming request to update social links:", { id, twitter, linkedin });

    const user = await User.findByIdAndUpdate(
      id,
      {
        $set: {
          "socialLinks.twitter": twitter ?? "",
          "socialLinks.linkedin": linkedin ?? "",
        },
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      console.log("No user found with id:", id);
      return res.status(404).json({ message: "User not found" });
    }

    console.log("User updated successfully:", user.socialLinks);
    return res.status(200).json(user);

  } catch (err) {
    console.error("Error updating social links:", err);
    return res.status(500).json({ message: "Could not save link. Please try again." });
  }
};
