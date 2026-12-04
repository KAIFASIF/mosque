
"use client";

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Avatar from "@mui/material/Avatar";
import { Mosque } from "@mui/icons-material";

import PrayerTimings from "./components/PrayerTimings";

export default function Home() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f5f8f5",
        pb: 5,
      }}
    >
      {/* MOSQUE HEADER */}
      <Box
        sx={{
          bgcolor: "#124b36",
          color: "white",
          py: 4,
          borderRadius: {
            xs: "0 0 24px 24px",
            md: "0 0 36px 36px",
          },
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Avatar
              sx={{
                width: 52,
                height: 52,
                bgcolor: "#ffffff22",
                color: "white",
              }}
            >
              <Mosque sx={{ fontSize: 30 }} />
            </Avatar>

            <Box>
              <Typography
                component="h1"
                sx={{
                  fontSize: { xs: 21, sm: 26 },
                  fontWeight: 700,
                }}
              >
                Masjid-e-Amena
              </Typography>

              <Typography
                variant="body2"
                sx={{ opacity: 0.8 }}
              >
                Daily Prayer Timings
              </Typography>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* LIVE PRAYER TIMINGS */}
      <Container
        maxWidth="lg"
        sx={{ mt: { xs: 3, sm: 4 } }}
      >
        <PrayerTimings />
      </Container>

      {/* FOOTER */}
      <Container maxWidth="lg">
        <Typography
          component="div"
          variant="caption"
          sx={{
            display: "block",
            textAlign: "center",
            color: "text.secondary",
            mt: 4,
          }}
        >
          اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ
        </Typography>
      </Container>
    </Box>
  );
}
