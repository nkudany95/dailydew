from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Category, SubCategory, Product, ProductImage, SiteSettings

User = get_user_model()


class AdminSubCategorySerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(read_only=True)
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = SubCategory
        fields = ["id", "category", "name", "slug", "image", "order", "is_active", "product_count"]

    def get_product_count(self, obj):
        return obj.products.count()


class AdminCategorySerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(read_only=True)
    subcategories = AdminSubCategorySerializer(many=True, read_only=True)
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            "id", "name", "slug", "description", "image", "order", "is_active",
            "subcategories", "product_count",
        ]

    def get_product_count(self, obj):
        return obj.products.count()


class AdminProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "product", "image", "order"]


class AdminProductSerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    subcategory_name = serializers.CharField(source="subcategory.name", read_only=True)
    gallery_images = AdminProductImageSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "category", "category_name", "subcategory", "subcategory_name",
            "short_description", "description", "price", "currency", "compare_at_price",
            "origin", "main_image", "gallery_images", "stock", "is_active", "is_featured",
            "created_at", "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def validate(self, attrs):
        category = attrs.get("category") or getattr(self.instance, "category", None)
        subcategory = attrs.get("subcategory", serializers.empty)
        if subcategory is serializers.empty:
            subcategory = getattr(self.instance, "subcategory", None)
        if subcategory and category and subcategory.category_id != category.id:
            raise serializers.ValidationError(
                {"subcategory": "Please pick a sub-category that belongs to the selected category."}
            )
        return attrs


class AdminSiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = [
            "site_name", "tagline", "logo", "whatsapp_number", "contact_email", "contact_phone",
            "instagram_url", "facebook_url", "tiktok_url", "momo_enabled", "airtel_enabled",
            "card_enabled", "whatsapp_order_intro",
        ]

    def validate_whatsapp_number(self, value):
        digits = value.replace("+", "").replace(" ", "")
        if not digits.isdigit():
            raise serializers.ValidationError(
                "Please enter numbers only, with the country code, e.g. 250790137327 (no + or spaces)."
            )
        return digits


class AdminUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "is_staff", "is_superuser"]
