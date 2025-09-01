import {
  ManageAccountsOutlined,
  EditOutlined,
  SaveOutlined,
  LocationOnOutlined,
  WorkOutlineOutlined,
} from "@mui/icons-material";
import {
  Box,
  Typography,
  Divider,
  useTheme,
  TextField,
  IconButton,
} from "@mui/material";
import UserImage from "components/UserImage";
import FlexBetween from "components/FlexBetween";
import WidgetWrapper from "components/WidgetWrapper";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const UserWidget = ({ userId, picturePath }) => {
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState({ twitter: false, linkedin: false });
  const [links, setLinks] = useState({ twitter: "", linkedin: "" });

  const { palette } = useTheme();
  const navigate = useNavigate();
  const token = useSelector((state) => state.token);
  const dark = palette.neutral.dark;
  const medium = palette.neutral.medium;
  const main = palette.neutral.main;

  const API_URL = process.env.REACT_APP_API_URL;

  const normalizeUrl = (url) => {
    if (!url) return "";
    return /^https?:\/\//i.test(url) ? url : `https://${url}`;
  };

  const getUser = async () => {
    try {
      const response = await fetch(`${API_URL}/users/${userId}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error(await response.text());
      const data = await response.json();
      setUser(data);
      setLinks(data.socialLinks || { twitter: "", linkedin: "" });
    } catch (err) {
      console.error("Failed to fetch user:", err);
    }
  };

  const saveLink = async (platform) => {
    try {
      const value = normalizeUrl(links[platform]);
      const response = await fetch(
        `${API_URL}/users/${userId}/social`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ [platform]: value }),
        }
      );
      if (!response.ok) throw new Error(await response.text());
      const updatedUser = await response.json();
      setUser(updatedUser);
      setLinks(updatedUser.socialLinks || { twitter: "", linkedin: "" });
      setEditing((prev) => ({ ...prev, [platform]: false }));
    } catch (err) {
      console.error("Failed to save link:", err);
      alert("Could not save link. Please try again.");
    }
  };

  useEffect(() => {
    getUser();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return null;

  const {
    firstName,
    lastName,
    location,
    occupation,
    viewedProfile,
    impressions,
    friends,
  } = user;

  return (
    <WidgetWrapper>
      {/* FIRST ROW */}
      <FlexBetween
        gap="0.5rem"
        pb="1.1rem"
        onClick={() => navigate(`/profile/${userId}`)}
      >
        <FlexBetween gap="1rem">
          <UserImage image={picturePath} />
          <Box>
            <Typography
              variant="h4"
              color={dark}
              fontWeight="500"
              sx={{
                "&:hover": {
                  color: palette.primary.light,
                  cursor: "pointer",
                },
              }}
            >
              {firstName} {lastName}
            </Typography>
            <Typography color={medium}>
              {Array.isArray(friends) ? friends.length : 0} friends
            </Typography>
          </Box>
        </FlexBetween>
        <ManageAccountsOutlined />
      </FlexBetween>

      <Divider />

      {/* SECOND ROW */}
      <Box p="1rem 0">
        <Box display="flex" alignItems="center" gap="1rem" mb="0.5rem">
          <LocationOnOutlined fontSize="large" sx={{ color: main }} />
          <Typography color={medium}>{location}</Typography>
        </Box>
        <Box display="flex" alignItems="center" gap="1rem">
          <WorkOutlineOutlined fontSize="large" sx={{ color: main }} />
          <Typography color={medium}>{occupation}</Typography>
        </Box>
      </Box>

      <Divider />

      {/* THIRD ROW */}
      <Box p="1rem 0">
        <FlexBetween mb="0.5rem">
          <Typography color={medium}>Profile Views</Typography>
          <Typography color={main} fontWeight="500">
            {viewedProfile}
          </Typography>
        </FlexBetween>
        <FlexBetween>
          <Typography color={medium}>Impressions of your post</Typography>
          <Typography color={main} fontWeight="500">
            {impressions}
          </Typography>
        </FlexBetween>
      </Box>

      <Divider />

      {/* FOURTH ROW */}
      <Box p="1rem 0">
        <Typography fontSize="1rem" color={main} fontWeight="500" mb="1rem">
          Social Profiles
        </Typography>

        {/* Twitter */}
        <FlexBetween gap="1rem" mb="0.5rem">
          <FlexBetween gap="1rem">
            <img src="../assets/twitter.png" alt="twitter" width={30} />
            <Box>
              <Typography color={main} fontWeight="500">Twitter</Typography>
              {editing.twitter ? (
                <TextField
                  size="small"
                  value={links.twitter}
                  onChange={(e) =>
                    setLinks({ ...links, twitter: e.target.value })
                  }
                  placeholder="https://twitter.com/yourhandle"
                />
              ) : (
                <Typography
                  component="a"
                  href={links.twitter || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ color: medium, textDecoration: "none" }}
                >
                  {links.twitter || "No link set"}
                </Typography>
              )}
            </Box>
          </FlexBetween>
          <IconButton
            onClick={() =>
              editing.twitter
                ? saveLink("twitter")
                : setEditing({ ...editing, twitter: true })
            }
          >
            {editing.twitter ? (
              <SaveOutlined sx={{ color: main }} />
            ) : (
              <EditOutlined sx={{ color: main }} />
            )}
          </IconButton>
        </FlexBetween>

        {/* LinkedIn */}
        <FlexBetween gap="1rem">
          <FlexBetween gap="1rem">
            <img src="../assets/linkedin.png" alt="linkedin" width={30} />
            <Box>
              <Typography color={main} fontWeight="500">LinkedIn</Typography>
              {editing.linkedin ? (
                <TextField
                  size="small"
                  value={links.linkedin}
                  onChange={(e) =>
                    setLinks({ ...links, linkedin: e.target.value })
                  }
                  placeholder="https://linkedin.com/in/yourid"
                />
              ) : (
                <Typography
                  component="a"
                  href={links.linkedin || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ color: medium, textDecoration: "none" }}
                >
                  {links.linkedin || "No link set"}
                </Typography>
              )}
            </Box>
          </FlexBetween>
          <IconButton
            onClick={() =>
              editing.linkedin
                ? saveLink("linkedin")
                : setEditing({ ...editing, linkedin: true })
            }
          >
            {editing.linkedin ? (
              <SaveOutlined sx={{ color: main }} />
            ) : (
              <EditOutlined sx={{ color: main }} />
            )}
          </IconButton>
        </FlexBetween>
      </Box>
    </WidgetWrapper>
  );
};

export default UserWidget;
