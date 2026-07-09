from rest_framework import serializers
from .models import Category, SubCategory, Product, ProductImage, SiteSettings


class SubCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SubCategory
        fields = ["id", "name", "slug", "image", "order"]


class CategorySerializer(serializers.ModelSerializer):
    subcategories = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description", "image", "order", "subcategories"]

    def get_subcategories(self, obj):
        qs = obj.subcategories.filter(is_active=True)
        return SubCategorySerializer(qs, many=True, context=self.context).data


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "image", "order"]


class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    subcategory_name = serializers.CharField(source="subcategory.name", read_only=True)
    subcategory_slug = serializers.CharField(source="subcategory.slug", read_only=True)
    origin_display = serializers.CharField(source="get_origin_display", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "short_description", "price", "currency",
            "compare_at_price", "origin", "origin_display", "main_image",
            "stock", "is_featured", "category_name", "category_slug",
            "subcategory_name", "subcategory_slug",
        ]


class ProductDetailSerializer(serializers.ModelSerializer):
    gallery_images = ProductImageSerializer(many=True, read_only=True)
    category = CategorySerializer(read_only=True)
    subcategory = SubCategorySerializer(read_only=True)
    origin_display = serializers.CharField(source="get_origin_display", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "short_description", "description", "price",
            "currency", "compare_at_price", "origin", "origin_display",
            "main_image", "gallery_images", "stock", "is_active", "is_featured",
            "category", "subcategory", "created_at",
        ]


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = [
            "site_name", "tagline", "logo", "whatsapp_number", "contact_email",
            "contact_phone", "instagram_url", "facebook_url", "tiktok_url",
            "momo_enabled", "airtel_enabled", "card_enabled", "whatsapp_order_intro",
        ]
