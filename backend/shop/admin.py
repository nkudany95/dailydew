from django import forms
from django.contrib import admin
from django.utils.html import format_html
from .models import Category, SubCategory, Product, ProductImage, SiteSettings


class SubCategoryInline(admin.TabularInline):
    model = SubCategory
    extra = 1
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "product_count", "is_active", "order")
    list_editable = ("order", "is_active")
    prepopulated_fields = {"slug": ("name",)}
    search_fields = ("name",)
    inlines = [SubCategoryInline]

    def product_count(self, obj):
        return obj.products.count()
    product_count.short_description = "Products"


@admin.register(SubCategory)
class SubCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "slug", "is_active", "order")
    list_filter = ("category",)
    list_editable = ("order", "is_active")
    prepopulated_fields = {"slug": ("name",)}
    search_fields = ("name",)


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


class ProductAdminForm(forms.ModelForm):
    class Meta:
        model = Product
        fields = "__all__"

    class Media:
        js = ("shop/subcategory_filter.js",)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    form = ProductAdminForm
    list_display = ("thumb", "name", "category", "subcategory", "price", "currency", "origin", "stock", "is_active", "is_featured")
    list_filter = ("category", "subcategory", "origin", "is_active", "is_featured")
    list_editable = ("price", "stock", "is_active", "is_featured")
    search_fields = ("name", "description")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [ProductImageInline]
    fieldsets = (
        ("Basic info", {"fields": ("name", "slug", "category", "subcategory")}),
        ("Description", {"fields": ("short_description", "description")}),
        ("Pricing & origin", {"fields": ("price", "compare_at_price", "currency", "origin")}),
        ("Media", {"fields": ("main_image",)}),
        ("Inventory & visibility", {"fields": ("stock", "is_active", "is_featured")}),
    )

    def thumb(self, obj):
        if obj.main_image:
            return format_html('<img src="{}" style="height:40px;border-radius:6px;" />', obj.main_image.url)
        return "—"
    thumb.short_description = ""


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    fieldsets = (
        ("Branding", {"fields": ("site_name", "tagline", "logo")}),
        ("Contact", {"fields": ("whatsapp_number", "contact_email", "contact_phone")}),
        ("Social", {"fields": ("instagram_url", "facebook_url", "tiktok_url")}),
        ("Checkout message", {"fields": ("whatsapp_order_intro",)}),
        ("Payment methods (enable once API keys are ready)", {"fields": ("momo_enabled", "airtel_enabled", "card_enabled")}),
    )

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False
