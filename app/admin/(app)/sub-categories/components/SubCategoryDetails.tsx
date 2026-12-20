import BaseInputController from "@/componentsBase/form/BaseInputController";
import { useConfirmService } from "@/providers/ConfirmProvider";
import { useModalService } from "@/providers/ModalProvider";
import { useSnackBar } from "@/providers/SnackbarProvider";
import { useGetCategoriesQuery } from "@/store/api/admin/categoryApi";
import {
  useCreateSubCategoryMutation,
  useUpdateSubCategoryMutation,
} from "@/store/api/admin/SubCategoryApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, Stack } from "@mui/material";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

type Props = {
  data?: any;
};

const SubCategoryForm = z.object({
  name: z.string("Name is required").trim().nonempty(),
  categoryId: z.number("Status is required"),
  status: z.number("Status is required"),
});

type SubCategoryFormType = z.infer<typeof SubCategoryForm>;

type ValidationError = {
  property: keyof SubCategoryFormType;
  constraints?: Record<string, string>;
};
const SubCategoryDetails = ({ data }: Props) => {
  const snackbar = useSnackBar();
  const confirmService = useConfirmService();
  const { data: categories } = useGetCategoriesQuery();

  const [createApi, result] = useCreateSubCategoryMutation();
  const [updateApi, updateResult] = useUpdateSubCategoryMutation();
  let modal = useModalService();
  const { control, handleSubmit, setError, setValues } = useForm({
    mode: "onChange",
    resolver: zodResolver(SubCategoryForm),
  });

  useEffect(() => {
    if (data) {
      setValues({
        name: data.name,
        categoryId: data.categoryId,
        status: data.status,
      });
    }
  }, []);
  const onSubmit = async (formData: SubCategoryFormType) => {
    confirmService.open({
      title: "Are you sure?",
      onOk: async () => {
        try {
          if (data) {
            await updateApi({ ...formData, id: data.id }).unwrap();
          } else {
            console.log("form data ====", formData);

            await createApi({ ...formData }).unwrap();
          }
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
                  setError(property, {
                    message,
                  }),
                );
              });
            } else {
              console.log(error);
              snackbar?.open({
                type: "error",
                message: "Failed to save SubCategory!",
              });
            }
          }
          confirmService.close();
        }
      },
    });
  };

  console.log(data, "modal data");

  return (
    <>
      <Stack direction={"column"} spacing={3} className="mt-3">
        <BaseInputController
          placeHolder="Name"
          label="Sub Category Name"
          control={control}
          name="name"
        />
        <BaseInputController
          placeHolder="Select Category"
          label="Categories"
          control={control}
          type="select"
          name="categoryId"
          items={categories
            ?.filter((c) => c.status)
            .sort((a, b) => a.name.localeCompare(b.name))}
        />

        <Box sx={{ width: "40%" }}>
          <BaseInputController
            placeHolder="Status"
            label="Status"
            control={control}
            name="status"
            type="select"
            items={[
              { name: "Active", value: 1 },
              { name: "Inactive", value: 0 },
            ]}
            checkedItem={1}
          />
        </Box>
      </Stack>

      <Stack
        className="pt-12"
        direction="row"
        spacing={2}
        sx={{ justifyContent: "end" }}
      >
        <Button variant="outlined" onClick={modal.close}>
          Cancel{" "}
        </Button>
        <Button onClick={handleSubmit(onSubmit)} variant="contained">
          {data ? "Update" : "Add"}
        </Button>
      </Stack>
    </>
  );
};

export default React.memo(SubCategoryDetails);
