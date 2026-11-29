import BaseInputController from "@/componentsBase/form/BaseInputController";
import BaseUpload from "@/componentsBase/Upload/BaseUpload";
import { Grid } from "@mui/material";
import React from "react";
import { Control } from "react-hook-form";
import { ProductFormType } from "./ProductDetails";

type Props = {
  control: Control<ProductFormType>;
};

const ProductUploadSingle = ({ control }: Props) => {
  return (
    <>
      {/* Witout variation */}

      <Grid container spacing={2} className="mt-5">
        <Grid size={6}>
          <BaseUpload
            control={control}
            name="image"
            label="Images *"
            isMultiple
            type="drop"
          />
        </Grid>
        <Grid size={6}>
          <BaseUpload
            control={control}
            name="image"
            type="drop"
            label="Videos"
            isMultiple
          />
        </Grid>

        <Grid size={2}>
          <BaseInputController
            placeHolder="Price"
            label="Price *"
            control={control}
            name="name"
            inputType="text"
          />
        </Grid>

        <Grid size={2}>
          <BaseInputController
            placeHolder="Quantity"
            label="Quantity *"
            control={control}
            name="name"
            inputType="text"
          />
        </Grid>
      </Grid>
    </>
  );
};

export default ProductUploadSingle;
