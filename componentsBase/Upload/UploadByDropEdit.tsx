"use client";

import AddAPhotoOutlinedIcon from "@mui/icons-material/AddAPhotoOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import { Box, Grid, IconButton, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import type { ControllerRenderProps } from "react-hook-form";
import React, { useEffect, useRef, useState } from "react";

type Attachment = string | File;

type Preview = {
  id: string;
  attachment: Attachment;
  src: string;
};

type Props = {
  field: ControllerRenderProps;
  label?: string;
  previewFiles?: string[];
};

const isAttachment = (value: unknown): value is Attachment =>
  typeof value === "string" ||
  (typeof File !== "undefined" && value instanceof File);

const getInitialAttachments = (
  fieldValue: unknown,
  previewFiles?: string[],
): Attachment[] => {
  const fieldAttachments = Array.isArray(fieldValue)
    ? fieldValue.filter(isAttachment)
    : [];
  const urls = Array.isArray(previewFiles) ? previewFiles : [];

  return [
    ...urls,
    ...fieldAttachments.filter(
      (attachment) =>
        typeof attachment !== "string" || !urls.includes(attachment),
    ),
  ].slice(0, 6);
};

const UploadByDropEdit = ({ field, label = "Images", previewFiles }: Props) => {
  const [previews, setPreviews] = useState<Preview[]>(() =>
    getInitialAttachments(field.value, previewFiles).map(
      (attachment, index) => ({
        id: `existing-${index}`,
        attachment,
        src: typeof attachment === "string" ? attachment : "",
      }),
    ),
  );
  const initialized = useRef(false);
  const objectUrls = useRef(new Map<File, string>());
  const onChange = field.onChange;

  const getObjectUrl = (file: File) => {
    let url = objectUrls.current.get(file);
    if (!url) {
      url = URL.createObjectURL(file);
      objectUrls.current.set(file, url);
    }
    return url;
  };

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      const initialAttachments = getInitialAttachments(
        field.value,
        previewFiles,
      );
      if (initialAttachments.length > 0) {
        onChange(initialAttachments);
      }
    }
  }, [field.value, onChange, previewFiles]);

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const updatePreviews = (nextPreviews: Preview[]) => {
    setPreviews(nextPreviews);
    field.onChange(nextPreviews.map(({ attachment }) => attachment));
  };

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || previews.length >= 6) return;

    updatePreviews([
      ...previews,
      {
        id: `${file.name}-${file.lastModified}-${Math.random()}`,
        attachment: file,
        src: getObjectUrl(file),
      },
    ]);
  };

  const handleRemove = (preview: Preview) => {
    if (preview.attachment instanceof File) {
      const url = objectUrls.current.get(preview.attachment);
      if (url) {
        URL.revokeObjectURL(url);
        objectUrls.current.delete(preview.attachment);
      }
    }

    updatePreviews(previews.filter((item) => item.id !== preview.id));
  };

  return (
    <>
      {/* {label && (
        <Typography variant="body2" sx={styles.label}>
          {label}
        </Typography>
      )} */}

      <Grid container spacing={2}>
        {Array.from({ length: 6 }, (_, index) => {
          const preview = previews[index];

          return (
            <Grid
              size={3}
              key={preview?.id ?? `upload-${index}`}
              sx={preview ? styles.previewItem : styles.uploadItem}
            >
              {preview ? (
                <>
                  <Box
                    component="img"
                    src={preview.src}
                    alt={
                      typeof preview.attachment === "string"
                        ? "Image attachment"
                        : preview.attachment.name
                    }
                    sx={styles.image}
                  />
                  <Box className="upload-edit-actions" sx={styles.actions}>
                    <IconButton
                      type="button"
                      color="secondary"
                      aria-label={`Delete image ${index + 1}`}
                      onClick={() => handleRemove(preview)}
                    >
                      <DeleteOutlineOutlinedIcon />
                    </IconButton>
                  </Box>
                </>
              ) : (
                <Box component="label" sx={styles.uploadLabel}>
                  <Box
                    component="input"
                    type="file"
                    accept="image/*"
                    onChange={handleUpload}
                    aria-label="Upload image"
                    sx={styles.hiddenInput}
                  />
                  <IconButton
                    component="span"
                    type="button"
                    sx={styles.uploadButton}
                  >
                    <AddAPhotoOutlinedIcon />
                    <Typography variant="body2">Upload</Typography>
                  </IconButton>
                </Box>
              )}
            </Grid>
          );
        })}
      </Grid>
    </>
  );
};

export default UploadByDropEdit;

const styles: Record<string, SxProps<Theme>> = {
  label: {
    color: "black",
    fontWeight: "bold",
    fontSize: "13px",
    mb: 1.5,
    display: "block",
  },
  previewItem: {
    height: 160,
    position: "relative",
    "&:hover .upload-edit-actions": {
      visibility: "visible",
      cursor: "pointer",
    },
  },
  uploadItem: {
    height: 160,
    bgcolor: "secondary.light",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    background: "gray",
  },
  actions: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: "100%",
    visibility: "hidden",
    display: "flex",
    justifyContent: "flex-end",
  },
  uploadLabel: {
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    bgcolor: "secondary.light",
  },
  hiddenInput: {
    display: "none",
  },
  uploadButton: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
};
