from django.db import models
from django.utils.text import slugify


ORIGIN_CHOICES = [
    ("RW", "Rwanda"),
    ("EU", "Europe"),
    ("AS", "Asia"),
    ("US", "USA"),
    ("OT", "Other"),
]

CURRENCY_CHOICES = [
    ("RWF", "RWF"),
    ("USD", "USD"),
]


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to="categories/", blank=True, null=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ["order", "name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class SubCategory(models.Model):
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="subcategories")
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=120, blank=True)
    image = models.ImageField(upload_to="subcategories/", blank=True, null=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Sub categories"
        unique_together = ("category", "slug")
        ordering = ["order", "name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.category.name} → {self.name}"


class Product(models.Model):
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    subcategory = models.ForeignKey(
        SubCategory, on_delete=models.SET_NULL, related_name="products", blank=True, null=True
    )
    short_description = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, choices=CURRENCY_CHOICES, default="RWF")
    compare_at_price = models.DecimalField(
        max_digits=12, decimal_places=2, blank=True, null=True,
        help_text="Optional original price, shown crossed out for discounts."
    )
    origin = models.CharField(max_length=2, choices=ORIGIN_CHOICES, default="RW")
    main_image = models.ImageField(upload_to="products/")
    stock = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.name)
            slug = base_slug
            counter = 1
            while Product.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def clean(self):
        from django.core.exceptions import ValidationError
        if self.subcategory_id and self.subcategory.category_id != self.category_id:
            raise ValidationError(
                {"subcategory": "This subcategory does not belong to the selected category."}
            )

    def __str__(self):
        return self.name


class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="gallery_images")
    image = models.ImageField(upload_to="products/gallery/")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return f"Image for {self.product.name}"


class SiteSettings(models.Model):
    """Singleton model holding store-wide, admin-editable settings."""

    site_name = models.CharField(max_length=100, default="Daily Dew")
    tagline = models.CharField(max_length=200, default="Your glow, made simple.")
    logo = models.ImageField(upload_to="site/", blank=True, null=True)
    whatsapp_number = models.CharField(
        max_length=20,
        default="250790137327",
        help_text="Digits only, with country code, no + or spaces. e.g. 250790137327",
    )
    contact_email = models.EmailField(default="info@dailydew.rw")
    contact_phone = models.CharField(max_length=30, default="+250790137327")
    instagram_url = models.URLField(blank=True)
    facebook_url = models.URLField(blank=True)
    tiktok_url = models.URLField(blank=True)
    momo_enabled = models.BooleanField(default=False, help_text="Toggle on once MoMo API is integrated.")
    airtel_enabled = models.BooleanField(default=False, help_text="Toggle on once Airtel Money API is integrated.")
    card_enabled = models.BooleanField(default=False, help_text="Toggle on once Visa/Mastercard gateway is integrated.")
    whatsapp_order_intro = models.TextField(
        default="Hello Daily Dew! I'd like to order:",
        help_text="Text placed at the top of the WhatsApp order message.",
    )

    class Meta:
        verbose_name = "Site Settings"
        verbose_name_plural = "Site Settings"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        pass

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return "Site Settings"
