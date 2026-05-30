import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Platform, TextInput, Modal, Image } from "react-native";
import * as ImagePicker from 'expo-image-picker';
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { getAssetUrl } from "@/lib/assets";
import { getApiBaseUrl } from "@/constants/oauth";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "expo-router";

export default function AdminScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const utils = trpc.useUtils();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  // Product management state
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    category: "standard" as "standard" | "customized" | "modification",
    price: "",
    imageUrl: "",
    isFeatured: false,
    specifications: [] as { key: string; value: string }[],
  });
  const [selectedImages, setSelectedImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadedImageUrls, setUploadedImageUrls] = useState<string[]>([]);

  // Fetch images for the product being edited via a proper React Query hook
  const { data: rawEditingImages } = trpc.productImages.byProduct.useQuery(
    { productId: editingProduct?.id ?? 0 },
    { enabled: !!editingProduct?.id }
  );
  const existingProductImages = (rawEditingImages || [])
    .filter(img => img.type === "image")
    .slice()
    .sort((a, b) => a.order - b.order);

  const { data: users, isLoading, refetch } = trpc.admin.users.useQuery(undefined, {
    enabled: user?.role === "admin",
  });

  const blockUserMutation = trpc.admin.blockUser.useMutation({
    onSuccess: () => {
      if (Platform.OS === 'web') {
        alert("✅ User blocked successfully");
      } else {
        Alert.alert("Success", "User blocked successfully");
      }
      refetch();
      setSelectedUserId(null);
    },
    onError: (error) => {
      if (Platform.OS === 'web') {
        alert("❌ Error: " + error.message);
      } else {
        Alert.alert("Error", error.message);
      }
    },
  });

  const unblockUserMutation = trpc.admin.unblockUser.useMutation({
    onSuccess: () => {
      if (Platform.OS === 'web') {
        alert("✅ User unblocked successfully");
      } else {
        Alert.alert("Success", "User unblocked successfully");
      }
      refetch();
      setSelectedUserId(null);
    },
    onError: (error) => {
      if (Platform.OS === 'web') {
        alert("❌ Error: " + error.message);
      } else {
        Alert.alert("Error", error.message);
      }
    },
  });

  const deleteUserMutation = trpc.admin.deleteUser.useMutation({
    onSuccess: () => {
      if (Platform.OS === 'web') {
        alert("✅ User deleted successfully");
      } else {
        Alert.alert("Success", "User deleted successfully");
      }
      refetch();
      setSelectedUserId(null);
    },
    onError: (error) => {
      if (Platform.OS === 'web') {
        alert("❌ Error: " + error.message);
      } else {
        Alert.alert("Error", error.message);
      }
    },
  });

  // Product queries and mutations
  const { data: products, isLoading: productsLoading, refetch: refetchProducts } = trpc.admin.products.useQuery(undefined, {
    enabled: user?.role === "admin",
  });

  const addProductImageMutation = trpc.admin.addProductImage.useMutation({
    onError: (error) => {
      console.error('[Admin] Error adding product image:', error);
    },
  });

  const updateProductImageMutation = trpc.admin.updateProductImage.useMutation({
    onSuccess: () => {
      utils.productImages.byProduct.invalidate({ productId: editingProduct?.id });
    },
    onError: (error) => {
      if (Platform.OS === 'web') {
        alert("❌ Error updating image order: " + error.message);
      }
    },
  });

  const deleteProductImageMutation = trpc.admin.deleteProductImage.useMutation({
    onSuccess: () => {
      utils.productImages.byProduct.invalidate({ productId: editingProduct?.id });
    },
    onError: (error) => {
      if (Platform.OS === 'web') {
        alert("❌ Error deleting image: " + error.message);
      }
    },
  });

  const handleDeleteImage = (image: { id: number }) => {
    if (Platform.OS === 'web') {
      if (!confirm("Delete this image? This cannot be undone.")) return;
      deleteProductImageMutation.mutate({ id: image.id, productId: editingProduct!.id });
    } else {
      Alert.alert("Delete Image", "Delete this image? This cannot be undone.", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteProductImageMutation.mutate({ id: image.id, productId: editingProduct!.id }) },
      ]);
    }
  };

  const handleSetAsFirstImage = async (targetImage: { id: number; order: number }) => {
    if (targetImage.order === 0) return; // already first
    // Shift every image from order 0..targetOrder-1 up by 1, then set target to 0
    const updates = existingProductImages
      .filter(img => img.order < targetImage.order)
      .map(img => updateProductImageMutation.mutateAsync({ id: img.id, order: img.order + 1, isMain: false }));
    await Promise.all(updates);
    await updateProductImageMutation.mutateAsync({ id: targetImage.id, order: 0, isMain: true });
  };

  const createProductMutation = trpc.admin.createProduct.useMutation({
    onSuccess: () => {
      if (Platform.OS === 'web') {
        alert("✅ Product created successfully");
      } else {
        Alert.alert("Success", "Product created successfully");
      }
      // Invalidate all product queries to update home page and other pages
      utils.products.list.invalidate();
      refetchProducts();
      setShowProductModal(false);
      resetProductForm();
    },
    onError: (error) => {
      if (Platform.OS === 'web') {
        alert("❌ Error: " + error.message);
      } else {
        Alert.alert("Error", error.message);
      }
    },
  });

  const updateProductMutation = trpc.admin.updateProduct.useMutation({
    onSuccess: () => {
      if (Platform.OS === 'web') {
        alert("✅ Product updated successfully");
      } else {
        Alert.alert("Success", "Product updated successfully");
      }
      // Invalidate all product queries to update home page and other pages
      utils.products.list.invalidate();
      refetchProducts();
      setShowProductModal(false);
      resetProductForm();
    },
    onError: (error) => {
      if (Platform.OS === 'web') {
        alert("❌ Error: " + error.message);
      } else {
        Alert.alert("Error", error.message);
      }
    },
  });

  const deleteProductMutation = trpc.admin.deleteProduct.useMutation({
    onSuccess: () => {
      if (Platform.OS === 'web') {
        alert("✅ Product deleted successfully");
      } else {
        Alert.alert("Success", "Product deleted successfully");
      }
      // Invalidate all product queries to update home page and other pages
      utils.products.list.invalidate();
      refetchProducts();
    },
    onError: (error) => {
      if (Platform.OS === 'web') {
        alert("❌ Error: " + error.message);
      } else {
        Alert.alert("Error", error.message);
      }
    },
  });

  const handleBlockUser = (userId: number) => {
    if (Platform.OS === 'web') {
      if (confirm("Are you sure you want to block this user?")) {
        blockUserMutation.mutate({ userId });
      }
    } else {
      Alert.alert(
        "Block User",
        "Are you sure you want to block this user?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Block", style: "destructive", onPress: () => blockUserMutation.mutate({ userId }) },
        ]
      );
    }
  };

  const handleUnblockUser = (userId: number) => {
    unblockUserMutation.mutate({ userId });
  };

  const handleDeleteUser = (userId: number) => {
    if (Platform.OS === 'web') {
      if (confirm("Are you sure you want to permanently delete this user? This action cannot be undone.")) {
        deleteUserMutation.mutate({ userId });
      }
    } else {
      Alert.alert(
        "Delete User",
        "Are you sure you want to permanently delete this user? This action cannot be undone.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Delete", style: "destructive", onPress: () => deleteUserMutation.mutate({ userId }) },
        ]
      );
    }
  };

  // Product management functions
  const resetProductForm = () => {
    setProductForm({
      name: "",
      description: "",
      category: "standard",
      price: "",
      imageUrl: "",
      isFeatured: false,
      specifications: [],
    });
    setEditingProduct(null);
    setSelectedImages([]);
    setUploadedImageUrls([]);
    setUploadingImages(false);
  };

  const handleCreateProduct = () => {
    setEditingProduct(null);
    resetProductForm();
    setShowProductModal(true);
  };

  const handleEditProduct = (product: any) => {
    setEditingProduct(product);
    const specs = product.specifications as Record<string, any> | null;
    const specEntries = specs
      ? Object.entries(specs).map(([key, value]) => ({ key, value: String(value) }))
      : [];
    setProductForm({
      name: product.name,
      description: product.description || "",
      category: product.category,
      price: product.price.toString(),
      imageUrl: product.imageUrl || "",
      isFeatured: product.isFeatured || false,
      specifications: specEntries,
    });
    setShowProductModal(true);
  };

  const handleSaveProduct = async () => {
    if (!productForm.name.trim() || !productForm.price) {
      if (Platform.OS === 'web') {
        alert("❌ Please fill in all required fields");
      } else {
        Alert.alert("Error", "Please fill in all required fields");
      }
      return;
    }

    const specsObject = productForm.specifications
      .filter(s => s.key.trim())
      .reduce((acc, s) => ({ ...acc, [s.key.trim()]: s.value }), {} as Record<string, string>);

    const productData = {
      name: productForm.name.trim(),
      description: productForm.description.trim() || undefined,
      category: productForm.category,
      price: parseFloat(productForm.price),
      imageUrl: productForm.imageUrl.trim() || uploadedImageUrls[0] || undefined,
      isFeatured: productForm.isFeatured,
      specifications: Object.keys(specsObject).length > 0 ? specsObject : undefined,
    };

    try {
      let productId: number;
      
      if (editingProduct) {
        await updateProductMutation.mutateAsync({ id: editingProduct.id, ...productData });
        productId = editingProduct.id;
      } else {
        productId = await createProductMutation.mutateAsync(productData);
      }

      // Add uploaded images to the product (max 10 images)
      if (uploadedImageUrls.length > 0) {
        try {
          // Use the already-fetched existingProductImages from the hook to get next order
          const nextOrderStart = existingProductImages.length;
          let nextOrder = nextOrderStart;

          for (let i = 0; i < uploadedImageUrls.length && nextOrder < 10; i++) {
            const url = uploadedImageUrls[i];
            const isMain = nextOrder === 0;

            await addProductImageMutation.mutateAsync({
              productId,
              imageUrl: url,
              isMain,
              order: nextOrder,
              type: 'image',
            });

            nextOrder++;
          }
        } catch (imageError) {
          const message = imageError instanceof Error ? imageError.message : "Unknown error";
          console.error('[Admin] Error adding images to database:', imageError);
          if (Platform.OS === 'web') {
            alert(`❌ Warning: Product saved but failed to add some images: ${message}`);
          } else {
            Alert.alert("Warning", `Product saved but failed to add some images: ${message}`);
          }
        }
      }

      setShowProductModal(false);
      resetProductForm();
    } catch {
      // Error handling is done by the mutations
    }
  };

  const handleDeleteProduct = (productId: number, productName: string) => {
    if (Platform.OS === 'web') {
      if (confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone.`)) {
        deleteProductMutation.mutate({ id: productId });
      }
    } else {
      Alert.alert(
        "Delete Product",
        `Are you sure you want to delete "${productName}"? This action cannot be undone.`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Delete", style: "destructive", onPress: () => deleteProductMutation.mutate({ id: productId }) },
        ]
      );
    }
  };

  // Image management functions
  const pickImages = async () => {
    try {
      // Request permissions
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permissionResult.granted === false) {
        Alert.alert("Permission required", "Permission to access camera roll is required!");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        aspect: undefined,
        allowsEditing: false,
      });

      if (!result.canceled) {
        setSelectedImages(prev => [...prev, ...result.assets]);
      }
    } catch (error) {
      console.error("Error picking images:", error);
      Alert.alert("Error", "Failed to pick images");
    }
  };

  const uploadImages = async () => {
    if (selectedImages.length === 0) return [];

    setUploadingImages(true);
    const uploadedUrls: string[] = [];

    try {
      for (const image of selectedImages) {
        const formData = new FormData();
        
        // Add product name to formData
        const productName = productForm.name.trim() || "temp";
        formData.append('productName', productName);
        
        if (Platform.OS === 'web') {
          // For web, fetch the blob and append it directly
          const response = await fetch(image.uri);
          const blob = await response.blob();
          formData.append('file', blob, image.fileName || `image-${Date.now()}.jpg`);
        } else {
          // For React Native, use the proper format
          formData.append('file', {
            uri: image.uri,
            type: image.type || 'image/jpeg',
            name: image.fileName || `image-${Date.now()}.jpg`,
          } as any);
        }

        const uploadResponse = await fetch(`${getApiBaseUrl()}/api/upload`, {
          method: 'POST',
          body: formData,
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
          },
        });

        if (!uploadResponse.ok) {
          const errorText = await uploadResponse.text();
          throw new Error(`Upload failed: ${uploadResponse.status} - ${errorText}`);
        }

        const uploadResult = await uploadResponse.json();
        // Store relative path only — getAssetUrl() resolves to correct host at render time
        uploadedUrls.push(uploadResult.url);
      }

      setUploadedImageUrls(prev => [...prev, ...uploadedUrls]);
      setSelectedImages([]); // Clear selected images after upload
      
      // Show success message
      if (Platform.OS === 'web') {
        alert(`✅ Successfully uploaded ${uploadedUrls.length} image(s)`);
      } else {
        Alert.alert("Success", `Successfully uploaded ${uploadedUrls.length} image(s)`);
      }
      
      return uploadedUrls;
    } catch (error) {
      console.error("Error uploading images:", error);
      if (Platform.OS === 'web') {
        alert("❌ Failed to upload images");
      } else {
        Alert.alert("Error", "Failed to upload images");
      }
      return [];
    } finally {
      setUploadingImages(false);
    }
  };

  const removeUploadedImage = (index: number) => {
    setUploadedImageUrls(prev => prev.filter((_, i) => i !== index));
  };

  const removeSelectedImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  // Check if user is admin
  if (!user) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-lg text-muted">Please sign in to access this page</Text>
          <TouchableOpacity
            className="mt-4 bg-primary px-6 py-3 rounded-lg"
            onPress={() => router.push("/auth/signin")}
          >
            <Text className="text-white font-semibold">Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  if (user.role !== "admin") {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-2xl font-bold text-foreground mb-2">Access Denied</Text>
          <Text className="text-lg text-muted text-center mb-4">
            You do not have permission to access this page.
          </Text>
          <TouchableOpacity
            className="mt-6 bg-primary px-6 py-3 rounded-lg"
            onPress={() => router.push("/(tabs)")}
          >
            <Text className="text-white font-semibold">Go to Home</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-12">
          <Text className="text-4xl font-bold text-white">Admin Panel</Text>
          <Text className="text-lg text-white/80 mt-2">User Management</Text>
        </View>

        {/* Content */}
        <View className="p-6">
          {isLoading ? (
            <View className="items-center justify-center py-12">
              <ActivityIndicator size="large" color="#0a7ea4" />
              <Text className="mt-4 text-muted">Loading users...</Text>
            </View>
          ) : !users || users.length === 0 ? (
            <View className="items-center justify-center py-12">
              <Text className="text-lg text-muted">No users found</Text>
            </View>
          ) : (
            <View className="gap-4">
              {/* Stats */}
              <View className="flex-row gap-4 mb-4">
                <View className="flex-1 bg-surface p-4 rounded-lg border border-border">
                  <Text className="text-2xl font-bold text-foreground">{users.length}</Text>
                  <Text className="text-sm text-muted">Total Users</Text>
                </View>
                <View className="flex-1 bg-surface p-4 rounded-lg border border-border">
                  <Text className="text-2xl font-bold text-green-600">
                    {users.filter((u: any) => u.status === "active").length}
                  </Text>
                  <Text className="text-sm text-muted">Active</Text>
                </View>
                <View className="flex-1 bg-surface p-4 rounded-lg border border-border">
                  <Text className="text-2xl font-bold text-red-600">
                    {users.filter((u: any) => u.status === "blocked").length}
                  </Text>
                  <Text className="text-sm text-muted">Blocked</Text>
                </View>
              </View>

              {/* Users List */}
              <Text className="text-xl font-bold text-foreground mb-2">All Users</Text>
              {users.map((u: any) => (
                <View
                  key={u.id}
                  className={`bg-surface border rounded-lg p-4 ${
                    u.status === "blocked" ? "border-red-300" : "border-border"
                  }`}
                >
                  {/* User Info */}
                  <View className="flex-row items-start justify-between mb-3">
                    <View className="flex-1">
                      <View className="flex-row items-center gap-2">
                        <Text className="text-lg font-semibold text-foreground">{u.name}</Text>
                        {u.role === "admin" && (
                          <View className="bg-primary px-2 py-1 rounded">
                            <Text className="text-xs text-white font-semibold">ADMIN</Text>
                          </View>
                        )}
                        {u.status === "blocked" && (
                          <View className="bg-red-500 px-2 py-1 rounded">
                            <Text className="text-xs text-white font-semibold">BLOCKED</Text>
                          </View>
                        )}
                      </View>
                      <Text className="text-sm text-muted mt-1">{u.email}</Text>
                      <Text className="text-xs text-muted mt-1">
                        ID: {u.id} • Joined: {new Date(u.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>

                  {/* Action Buttons */}
                  {u.id !== user.id && (
                    <View className="flex-row gap-2 mt-2">
                      {u.status === "active" ? (
                        <TouchableOpacity
                          className="flex-1 bg-yellow-500 px-4 py-2 rounded-lg"
                          onPress={() => handleBlockUser(u.id)}
                          disabled={blockUserMutation.isPending && selectedUserId === u.id}
                        >
                          {blockUserMutation.isPending && selectedUserId === u.id ? (
                            <ActivityIndicator color="white" size="small" />
                          ) : (
                            <Text className="text-white font-semibold text-center">Block User</Text>
                          )}
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity
                          className="flex-1 bg-green-600 px-4 py-2 rounded-lg"
                          onPress={() => handleUnblockUser(u.id)}
                          disabled={unblockUserMutation.isPending && selectedUserId === u.id}
                        >
                          {unblockUserMutation.isPending && selectedUserId === u.id ? (
                            <ActivityIndicator color="white" size="small" />
                          ) : (
                            <Text className="text-white font-semibold text-center">Unblock</Text>
                          )}
                        </TouchableOpacity>
                      )}
                      
                      <TouchableOpacity
                        className="flex-1 bg-red-500 px-4 py-2 rounded-lg"
                        onPress={() => {
                          setSelectedUserId(u.id);
                          handleDeleteUser(u.id);
                        }}
                        disabled={deleteUserMutation.isPending && selectedUserId === u.id}
                      >
                        {deleteUserMutation.isPending && selectedUserId === u.id ? (
                          <ActivityIndicator color="white" size="small" />
                        ) : (
                          <Text className="text-white font-semibold text-center">Delete</Text>
                        )}
                      </TouchableOpacity>
                    </View>
                  )}
                  
                  {u.id === user.id && (
                    <View className="bg-blue-50 px-3 py-2 rounded mt-2">
                      <Text className="text-sm text-blue-600 text-center">This is your account</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Product Management Section */}
        <View className="p-6 border-t border-border">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-2xl font-bold text-foreground">Product Management</Text>
            <TouchableOpacity
              className="bg-primary px-4 py-2 rounded-lg"
              onPress={handleCreateProduct}
            >
              <Text className="text-white font-semibold">Add Product</Text>
            </TouchableOpacity>
          </View>

          {productsLoading ? (
            <View className="items-center justify-center py-12">
              <ActivityIndicator size="large" color="#0a7ea4" />
              <Text className="mt-4 text-muted">Loading products...</Text>
            </View>
          ) : !products || products.length === 0 ? (
            <View className="items-center justify-center py-12">
              <Text className="text-lg text-muted">No products found</Text>
            </View>
          ) : (
            <View className="gap-4">
              {/* Product Stats */}
              <View className="flex-row gap-4 mb-4">
                <View className="flex-1 bg-surface p-4 rounded-lg border border-border">
                  <Text className="text-2xl font-bold text-foreground">{products.length}</Text>
                  <Text className="text-sm text-muted">Total Products</Text>
                </View>
                <View className="flex-1 bg-surface p-4 rounded-lg border border-border">
                  <Text className="text-2xl font-bold text-blue-600">
                    {products.filter(p => p.category === "standard").length}
                  </Text>
                  <Text className="text-sm text-muted">Standard</Text>
                </View>
                <View className="flex-1 bg-surface p-4 rounded-lg border border-border">
                  <Text className="text-2xl font-bold text-green-600">
                    {products.filter(p => p.category === "customized").length}
                  </Text>
                  <Text className="text-sm text-muted">Customized</Text>
                </View>
              </View>

              {/* Products List */}
              <Text className="text-xl font-bold text-foreground mb-2">All Products</Text>
              {products.map((product) => (
                <View
                  key={product.id}
                  className="bg-surface border rounded-lg p-4 border-border"
                >
                  {/* Product Info */}
                  <View className="flex-row items-start justify-between mb-3">
                    <View className="flex-1">
                      <View className="flex-row items-center gap-2 mb-1">
                        <Text className="text-lg font-semibold text-foreground">{product.name}</Text>
                        <View className={`px-2 py-1 rounded ${
                          product.category === "standard" ? "bg-blue-100" :
                          product.category === "customized" ? "bg-green-100" : "bg-purple-100"
                        }`}>
                          <Text className={`text-xs font-semibold ${
                            product.category === "standard" ? "text-blue-600" :
                            product.category === "customized" ? "text-green-600" : "text-purple-600"
                          }`}>
                            {product.category.toUpperCase()}
                          </Text>
                        </View>
                      </View>
                      <Text className="text-sm text-muted mt-1">${Number(product.price).toFixed(2)}</Text>
                      {product.description && (
                        <Text className="text-sm text-muted mt-1" numberOfLines={2}>
                          {product.description}
                        </Text>
                      )}
                      <Text className="text-xs text-muted mt-1">
                        ID: {product.id} • Created: {new Date(product.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>

                  {/* Action Buttons */}
                  <View className="flex-row gap-2 mt-2">
                    <TouchableOpacity
                      className="flex-1 bg-blue-500 px-4 py-2 rounded-lg"
                      onPress={() => handleEditProduct(product)}
                    >
                      <Text className="text-white font-semibold text-center">Edit</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      className="flex-1 bg-red-500 px-4 py-2 rounded-lg"
                      onPress={() => handleDeleteProduct(product.id, product.name)}
                      disabled={deleteProductMutation.isPending}
                    >
                      {deleteProductMutation.isPending ? (
                        <ActivityIndicator color="white" size="small" />
                      ) : (
                        <Text className="text-white font-semibold text-center">Delete</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Product Modal */}
        <Modal
          visible={showProductModal}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setShowProductModal(false)}
        >
          <View className="flex-1 bg-background">
            <View className="bg-primary px-6 py-12">
              <Text className="text-2xl font-bold text-white">
                {editingProduct ? "Edit Product" : "Add Product"}
              </Text>
            </View>

            <ScrollView className="flex-1 p-6">
              <View className="gap-4">
                <View>
                  <Text className="text-sm font-semibold text-foreground mb-2">Name *</Text>
                  <TextInput
                    className="border border-border rounded-lg p-3 bg-surface text-foreground"
                    value={productForm.name}
                    onChangeText={(text) => setProductForm(prev => ({ ...prev, name: text }))}
                    placeholder="Product name"
                  />
                </View>

                <View>
                  <Text className="text-sm font-semibold text-foreground mb-2">Description</Text>
                  <TextInput
                    className="border border-border rounded-lg p-3 bg-surface text-foreground"
                    value={productForm.description}
                    onChangeText={(text) => setProductForm(prev => ({ ...prev, description: text }))}
                    placeholder="Product description"
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View>
                  <Text className="text-sm font-semibold text-foreground mb-2">Category</Text>
                  <View className="flex-row gap-2">
                    {["standard", "customized", "modification"].map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        className={`flex-1 p-3 rounded-lg border ${
                          productForm.category === cat ? "border-primary bg-primary/10" : "border-border"
                        }`}
                        onPress={() => setProductForm(prev => ({ ...prev, category: cat as any }))}
                      >
                        <Text className={`text-center font-semibold ${
                          productForm.category === cat ? "text-primary" : "text-muted"
                        }`}>
                          {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View>
                  <Text className="text-sm font-semibold text-foreground mb-2">Price *</Text>
                  <TextInput
                    className="border border-border rounded-lg p-3 bg-surface text-foreground"
                    value={productForm.price}
                    onChangeText={(text) => setProductForm(prev => ({ ...prev, price: text }))}
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                  />
                </View>

                <View>
                  <Text className="text-sm font-semibold text-foreground mb-2">Featured Plan</Text>
                  <TouchableOpacity
                    className={`p-4 rounded-lg border flex-row items-center justify-between ${
                      productForm.isFeatured ? "border-primary bg-primary/10" : "border-border bg-surface"
                    }`}
                    onPress={() => setProductForm(prev => ({ ...prev, isFeatured: !prev.isFeatured }))}
                  >
                    <Text className={`font-semibold ${productForm.isFeatured ? "text-primary" : "text-muted"}`}>
                      Show in Featured Plans on Home Page
                    </Text>
                    <Text className="text-2xl">{productForm.isFeatured ? "⭐" : "☆"}</Text>
                  </TouchableOpacity>
                </View>

                <View>
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-sm font-semibold text-foreground">Specifications</Text>
                    <TouchableOpacity
                      className="bg-primary/10 px-3 py-1 rounded-lg"
                      onPress={() =>
                        setProductForm(prev => ({
                          ...prev,
                          specifications: [...prev.specifications, { key: "", value: "" }],
                        }))
                      }
                    >
                      <Text className="text-primary text-xs font-semibold">+ Add Row</Text>
                    </TouchableOpacity>
                  </View>
                  {productForm.specifications.length === 0 ? (
                    <Text className="text-xs text-muted italic">No specifications yet. Tap Add Row to add one.</Text>
                  ) : (
                    <View className="gap-2">
                      {productForm.specifications.map((spec, index) => (
                        <View key={index} className="flex-row items-center gap-2">
                          <TextInput
                            className="flex-1 border border-border rounded-lg p-2 bg-surface text-foreground text-sm"
                            value={spec.key}
                            onChangeText={(text) =>
                              setProductForm(prev => {
                                const updated = [...prev.specifications];
                                updated[index] = { ...updated[index], key: text };
                                return { ...prev, specifications: updated };
                              })
                            }
                            placeholder="Key (e.g. Bedrooms)"
                          />
                          <TextInput
                            className="flex-1 border border-border rounded-lg p-2 bg-surface text-foreground text-sm"
                            value={spec.value}
                            onChangeText={(text) =>
                              setProductForm(prev => {
                                const updated = [...prev.specifications];
                                updated[index] = { ...updated[index], value: text };
                                return { ...prev, specifications: updated };
                              })
                            }
                            placeholder="Value (e.g. 3)"
                          />
                          <TouchableOpacity
                            className="w-8 h-8 items-center justify-center bg-red-100 rounded-lg"
                            onPress={() =>
                              setProductForm(prev => ({
                                ...prev,
                                specifications: prev.specifications.filter((_, i) => i !== index),
                              }))
                            }
                          >
                            <Text className="text-red-500 font-bold">×</Text>
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  )}
                </View>

                <View>
                  <Text className="text-sm font-semibold text-foreground mb-2">Image URL</Text>
                  <TextInput
                    className="border border-border rounded-lg p-3 bg-surface text-foreground"
                    value={productForm.imageUrl}
                    onChangeText={(text) => setProductForm(prev => ({ ...prev, imageUrl: text }))}
                    placeholder="Image URL (optional)"
                  />
                  
                  {existingProductImages.length > 0 && (
                    <View className="mt-2">
                      <Text className="text-xs text-muted mb-2">Existing images (in upload order):</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View className="flex-row gap-2">
                          {existingProductImages.map((image, index) => (
                            <View key={image.id} className="gap-1">
                              <TouchableOpacity
                                className={`relative border-2 rounded-lg ${
                                  productForm.imageUrl === image.imageUrl ? "border-primary" : "border-transparent"
                                }`}
                                onPress={() => setProductForm(prev => ({ ...prev, imageUrl: image.imageUrl }))}
                              >
                                <Image
                                  source={{ uri: getAssetUrl(image.imageUrl) }}
                                  className="w-20 h-20 rounded-lg"
                                  resizeMode="cover"
                                />
                                <View className="absolute bottom-0 left-0 right-0 bg-black/60 rounded-b-lg">
                                  <Text className="text-white text-xs text-center py-0.5">
                                    {index === 0 ? "1st (main)" : `#${index + 1}`}
                                  </Text>
                                </View>
                                {productForm.imageUrl === image.imageUrl && (
                                  <View className="absolute top-1 right-1 bg-primary rounded-full w-5 h-5 items-center justify-center">
                                    <Text className="text-white text-xs font-bold">✓</Text>
                                  </View>
                                )}
                              </TouchableOpacity>
                              {index !== 0 && (
                                <TouchableOpacity
                                  className="bg-primary/10 rounded px-1 py-0.5"
                                  onPress={() => handleSetAsFirstImage(image)}
                                  disabled={updateProductImageMutation.isPending}
                                >
                                  <Text className="text-primary text-xs text-center font-semibold">Set as 1st</Text>
                                </TouchableOpacity>
                              )}
                              <TouchableOpacity
                                className="bg-red-100 rounded px-1 py-0.5"
                                onPress={() => handleDeleteImage(image)}
                                disabled={deleteProductImageMutation.isPending}
                              >
                                <Text className="text-red-500 text-xs text-center font-semibold">Delete</Text>
                              </TouchableOpacity>
                            </View>
                          ))}
                        </View>
                      </ScrollView>
                    </View>
                  )}
                </View>

                <View>
                  <Text className="text-sm font-semibold text-foreground mb-2">Upload Images</Text>
                  
                  <TouchableOpacity
                    className="border border-border rounded-lg p-3 bg-surface mb-2"
                    onPress={pickImages}
                    disabled={uploadingImages}
                  >
                    <Text className="text-foreground text-center">
                      Select Images from Gallery
                    </Text>
                  </TouchableOpacity>

                  {selectedImages.length > 0 && (
                    <View className="mb-2">
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-sm text-muted">
                          Ready to upload ({selectedImages.length}):
                        </Text>
                        <TouchableOpacity
                          className="bg-primary px-3 py-1 rounded"
                          onPress={uploadImages}
                          disabled={uploadingImages}
                        >
                          {uploadingImages ? (
                            <ActivityIndicator size="small" color="white" />
                          ) : (
                            <Text className="text-white text-xs font-semibold">Upload</Text>
                          )}
                        </TouchableOpacity>
                      </View>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View className="flex-row gap-2">
                          {selectedImages.map((image, index) => (
                            <View key={index} className="relative">
                              <Image
                                source={{ uri: image.uri }}
                                className="w-20 h-20 rounded-lg"
                                resizeMode="cover"
                              />
                              <TouchableOpacity
                                className="absolute -top-2 -right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center"
                                onPress={() => removeSelectedImage(index)}
                              >
                                <Text className="text-white text-xs font-bold">×</Text>
                              </TouchableOpacity>
                            </View>
                          ))}
                        </View>
                      </ScrollView>
                    </View>
                  )}

                  {uploadedImageUrls.length > 0 && (
                    <View>
                      <Text className="text-sm text-muted mb-2">
                        Uploaded Images ({uploadedImageUrls.length}):
                      </Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View className="flex-row gap-2">
                          {uploadedImageUrls.map((url, index) => (
                            <View key={index} className="relative">
                              <Image
                                source={{ uri: getAssetUrl(url) }}
                                className="w-20 h-20 rounded-lg"
                                resizeMode="cover"
                              />
                              <View className="absolute bottom-0 left-0 right-0 bg-black/50 rounded-b-lg">
                                <Text className="text-white text-xs text-center py-1">
                                  {index === 0 ? "Main" : `Img ${index + 1}`}
                                </Text>
                              </View>
                              <TouchableOpacity
                                className="absolute -top-2 -right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center"
                                onPress={() => removeUploadedImage(index)}
                              >
                                <Text className="text-white text-xs font-bold">×</Text>
                              </TouchableOpacity>
                            </View>
                          ))}
                        </View>
                      </ScrollView>
                    </View>
                  )}
                </View>
              </View>

              <View className="flex-row gap-4 mt-8">
                <TouchableOpacity
                  className="flex-1 bg-gray-500 px-6 py-3 rounded-lg"
                  onPress={() => setShowProductModal(false)}
                >
                  <Text className="text-white font-semibold text-center">Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  className="flex-1 bg-primary px-6 py-3 rounded-lg"
                  onPress={handleSaveProduct}
                  disabled={createProductMutation.isPending || updateProductMutation.isPending}
                >
                  {(createProductMutation.isPending || updateProductMutation.isPending) ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text className="text-white font-semibold text-center">
                      {editingProduct ? "Update" : "Create"}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </Modal>
      </ScrollView>
    </ScreenContainer>
  );
}
