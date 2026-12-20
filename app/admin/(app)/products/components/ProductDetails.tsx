"use client";

import BaseInputController from "@/componentsBase/form/BaseInputController";
import { useConfirmService } from "@/providers/ConfirmProvider";
import { useModalService } from "@/providers/ModalProvider";
import { useSnackBar } from "@/providers/SnackbarProvider";
import {
  useCreateProductMutation,
  useUpdateProductMutation,
  type IProduct,
} from "@/store/api/admin/productApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { CloseOutlined } from "@mui/icons-material";
import {
  Box,
  Button,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  type SxProps,
  type Theme,
} from "@mui/material";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import ProductUploadByVariation from "./ProductUploadByVariation";
import ProductUploadSingle from "./ProductUploadSingle";
import { useGetCategoriesQuery } from "@/store/api/admin/categoryApi";

type Props = {
  data?: IProduct;
};

let apiData = {
  name: "Product 1",
  description: "Product description",
  variationId: 5,
  price: 12,
  quantity: 100,
  // images: [
  //   "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
  //   "http://localhost:5000//uploads/images/categories/1797311716104.png",
  //   "http://localhost:5000//uploads/images/categories/1797311675799.jpeg",
  //   "http://localhost:5000//uploads/images/categories/1797311687381.jpeg",
  //   "http://localhost:5000//uploads/images/categories/1797311649192.jpeg",
  // ],
  // videos: ["http://localhost:5000//uploads/images/banners/1795362301611.jpeg"],
  variations: [
    // {
    //   colorId: 1,
    //   images: [
    //     "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
    //   ],
    //   videos: [
    //     "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
    //   ],
    //   sizes: [
    //     {
    //       sizeId: 1,
    //       price: 99,
    //       quantity: 999,
    //     },
    //     {
    //       sizeId: 2,
    //       price: 11,
    //       quantity: 110,
    //     },
    //   ],
    // },
    // {
    //   colorId: 3,
    //   images: [
    //     "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
    //   ],
    //   videos: [
    //     "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
    //   ],
    //   sizes: [
    //     {
    //       sizeId: 1,
    //       price: 1,
    //       quantity: 10,
    //     },
    //   ],
    // },

    {
      // sizeId: 1,
      // colorId: 1,
      // weightId: 1,
      pieceId: 1,
      quantity: 100,
      price: 5000,
      images: [
        "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
      ],
      videos: [
        "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
      ],
    },

    {
      // sizeId: 2,
      // colorId: 2,
      // weightId: 2,
      pieceId: 2,
      quantity: 80,
      price: 400,
      images: [
        "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
      ],
      videos: [
        "http://localhost:5000//uploads/images/banners/1795362301611.jpeg",
      ],
    },
  ],
};

const subCategoriesApiData = [
  {
    id: 1,
    name: "Loofer",
    categoryId: 1,
  },
  {
    id: 2,
    name: "Sandal",
    categoryId: 1,
  },
  {
    id: 3,
    name: "Shirt",
    categoryId: 2,
  },
];

const ProductFormSchema = (data?: any, variationId: number | null = null) =>
  z.object({
    name: z.string("Name is required").trim().nonempty(),
    description: z.string("Description is required").trim().nonempty(),
    categoryId: z.number("Category is required").optional(),
    subCategoryId: z.number("Sub Category is required").optional(),
    images:
      !variationId && !data.images
        ? z.array(z.file(), "Image is required")
        : z.any(),
    videos:
      !variationId && !data.videos
        ? z.array(z.file(), "Video is required")
        : z.any(),
    price: !variationId ? z.number("Price is required").min(0) : z.any(),
    quantity: !variationId ? z.number("Quantity is required").min(0) : z.any(),
  });

export type ProductFormType = z.infer<ReturnType<typeof ProductFormSchema>>;
type ValidationError = {
  property: keyof ProductFormType;
  constraints?: Record<string, string>;
};

const ProductDetails = ({ data }: Props) => {
  const variationRef = useRef<null | {
    variations: any;
    resetVariation: () => void;
  }>(null);
  const [variationId, setVariationId] = useState<number | null>(null);
  const snackbar = useSnackBar();
  const confirmService = useConfirmService();
  const [createApi] = useCreateProductMutation();
  const [updateApi] = useUpdateProductMutation();

  const { data: categories } = useGetCategoriesQuery();

  const [subCategories, setSubCategories] = useState(subCategoriesApiData);
  const modal = useModalService();
  const {
    control,
    handleSubmit,
    setError,
    setValues,
    reset,
    getValues,
    watch,
    formState: { errors },
  } = useForm<ProductFormType>({
    mode: "onChange",
    resolver: zodResolver(ProductFormSchema(apiData, variationId)),
  });
  useEffect(() => {
    if (false) {
      setVariationId(apiData.variationId);
      setValues({
        name: apiData.name,
        description: apiData.description,
        price: apiData.price,
        quantity: apiData.quantity,
      });
    }
  }, []);

  useEffect(() => {
    let categoryId = watch("categoryId");
    setSubCategories(
      subCategoriesApiData.filter((f) => f.categoryId == categoryId),
    );
  }, [watch("categoryId")]);

  const variations = [
    { id: 1, name: "Size" },
    { id: 2, name: "Color" },
    { id: 3, name: "Size & Color" },
    { id: 4, name: "Weight" },
    { id: 5, name: "Pieces" },
  ];

  const onSubmit = async (formData: ProductFormType) => {
    let data: any = { ...formData, variationId };
    if (variationId) {
      let variationsData = variationRef.current?.variations;
      data = { ...data, variations: variationsData };
    }
    console.log(data, "data");
    confirmService.open({
      title: "Are you sure?",
      onOk: async () => {
        try {
          // if (data) {
          //   await updateApi({ ...formData, id: data.id }).unwrap();
          // } else {
          //   await createApi(formData).unwrap();
          // }
          snackbar?.open({
            type: "success",
            message: (data ? "Updated" : "Create") + " Successfully",
          });
          modal.close();
          confirmService.close();
        } catch (error) {
          if (error) {
            const validationErrors = (
              error as { data?: { errors?: ValidationError[] } }
            )?.data?.errors;
            if (validationErrors) {
              validationErrors.forEach(({ property, constraints }) => {
                Object.values(constraints!).forEach((message) =>
                  setError(property, { message }),
                );
              });
            } else {
              console.log(error);
              snackbar?.open({
                type: "error",
                message: "Failed to save product!",
              });
            }
          }
          confirmService.close();
        }
      },
    });
  };

  const handleResetForm = () => {
    reset({
      name: "",
      description: "",
      price: undefined,
      quantity: undefined,
      images: [],
      videos: [],
    });
  };

  // console.log(categories, "cat data");

  // console.log(errors, "form error");
  return (
    <>
      <Box sx={styles.container}>
        {/* Scrollable content */}
        <Box sx={styles.content}>
          <Grid container spacing={2}>
            <Grid size={8}>
              <BaseInputController
                placeHolder="Name"
                label="Name *"
                control={control}
                name="name"
              />
            </Grid>
            <Grid size={2}>
              <BaseInputController
                placeHolder="Category"
                label="Category"
                control={control}
                name="categoryId"
                type="select"
                items={categories}
              />
            </Grid>
            <Grid size={2}>
              <BaseInputController
                placeHolder="Sub Category"
                label="Sub Category"
                control={control}
                name="subCategoryId"
                type="select"
                items={subCategories}
              />
            </Grid>

            <Grid size={10}>
              <BaseInputController
                placeHolder="Product Description..."
                label="Description *"
                control={control}
                name="description"
                type="textArea"
                textAreaRows={6}
              />
            </Grid>
            <Grid size={2}>
              <label htmlFor="variationId" style={styles.label}>
                Variation
              </label>
              <TextField
                id="variationId"
                select
                placeholder="Select Variant"
                label="Select variation"
                fullWidth
                size="small"
                value={variationId ?? ""}
                onChange={(e) => {
                  setVariationId(Number(e.target.value));
                  handleResetForm();
                  variationRef.current?.resetVariation();
                }}
                slotProps={{
                  select: {
                    IconComponent: variationId ? () => null : undefined,
                    endAdornment: variationId && (
                      <InputAdornment position="end" sx={styles.inputAdornment}>
                        <IconButton
                          size="small"
                          edge="end"
                          onClick={(e) => {
                            e.stopPropagation();
                            setVariationId(null);
                          }}
                          sx={styles.clearButton}
                        >
                          <CloseOutlined fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              >
                {variations.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>

          {variationId ? (
            <ProductUploadByVariation
              variationId={variationId}
              control={control}
              ref={variationRef}
              // variationData={apiData.variations}
              variationData={[]}
            />
          ) : (
            <ProductUploadSingle previewData={apiData} control={control} />
          )}

          {/* {data?.image && <ProductImagePreview image={data.image} />} */}
        </Box>

        {/* Fixed footer */}
        <Stack direction="row" spacing={2} sx={styles.footer}>
          <Button variant="outlined" onClick={modal.close}>
            Cancel
          </Button>

          <Button onClick={handleSubmit(onSubmit)} variant="contained">
            {data ? "Update" : "Add"}
          </Button>
        </Stack>
      </Box>
    </>
  );
};

export default React.memo(ProductDetails);

type Styles = {
  label: React.CSSProperties;
  container: SxProps<Theme>;
  content: SxProps<Theme>;
  inputAdornment: SxProps<Theme>;
  clearButton: SxProps<Theme>;
  footer: SxProps<Theme>;
};

const styles: Styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    maxHeight: "75vh",
    overflow: "hidden",
  },
  content: {
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    p: 2,
  },
  inputAdornment: { mr: "-8px" },
  clearButton: { mr: "-20px !important" },
  footer: {
    p: 2,
    flexShrink: 0,
    borderTop: 1,
    borderColor: "divider",
    bgcolor: "background.paper",
    justifyContent: "flex-end",
  },
  label: {
    color: "black",
    fontWeight: "bold",
    fontSize: "13px",
    marginBottom: "12px",
    display: "block",
  },
};
