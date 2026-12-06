import React, { useState } from "react";
import { Variation } from "./ProductUploadByVariation";
import { Box, Grid, IconButton, Stack, Typography } from "@mui/material";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import AddAPhotoOutlinedIcon from "@mui/icons-material/AddAPhotoOutlined";
type Props = {
  setState: React.Dispatch<React.SetStateAction<Variation[]>>;
  field: string;
  index: number;
  data: string[];
};

const UploadAttachmentEdit = ({ data, setState, field, index }: Props) => {
  const maximumFields = 5;

  const renderItems: React.ReactNode[] = [];

  for (let index = 0; index < maximumFields; index++) {
    if (data[index]) {
      renderItems.push(
        <>
          <Grid
            size={3}
            key={index}
            sx={{
              height: "160px",
              position: "relative",
              "&:hover > .MuiBox-root ": {
                visibility: "visible",
                transition: "ease",
                cursor: "pointer",
              },
            }}
          >
            <img src={data[index]} alt="image" width={"100%"} height={"100%"} />

            <Box
              sx={{
                position: "absolute",
                bottom: 0,
                left: 0,
                width: "100%",
                visibility: "hidden",
              }}
            >
              <Stack
                direction="row"
                spacing={2}
                sx={{ justifyContent: "space-between" }}
              >
                <IconButton color="secondary">
                  <AddOutlinedIcon />
                </IconButton>

                <IconButton color="secondary">
                  <DeleteOutlineOutlinedIcon />
                </IconButton>
              </Stack>
            </Box>
          </Grid>
        </>,
      );
    } else {
      renderItems.push(
        <Grid
          size={3}
          key={index}
          sx={(theme) => ({
            background: theme.palette.secondary.light,
            // position: "relative",
            height: "160px",
          })}
        >
          <Box sx={{ height: "100%" }} className="flex-center">
            <input type="file" style={{ opacity: 0 }} />
            <IconButton
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <AddAPhotoOutlinedIcon />

              <Typography variant="body2">Upload</Typography>
            </IconButton>
          </Box>
        </Grid>,
      );
    }
  }

  console.log(renderItems, "Items");

  return (
    <>
      <Grid container spacing={2}>
        {renderItems}
      </Grid>
    </>
  );
};

export default UploadAttachmentEdit;
