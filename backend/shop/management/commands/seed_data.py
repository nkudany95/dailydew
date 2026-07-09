from django.core.management.base import BaseCommand
from shop.models import Category, SubCategory, SiteSettings


class Command(BaseCommand):
    help = "Seed Daily Dew with starter categories and site settings"

    def handle(self, *args, **options):
        settings_obj = SiteSettings.load()
        if settings_obj.contact_email != "info@dailydew.rw":
            settings_obj.contact_email = "info@dailydew.rw"
        settings_obj.contact_phone = "+250790137327"
        settings_obj.whatsapp_number = "250790137327"
        settings_obj.tagline = "Your glow, made simple."
        settings_obj.site_name = "Daily Dew"
        settings_obj.save()
        self.stdout.write(self.style.SUCCESS("Site settings ready."))

        starter = {
            "Skincare": ["Cleansers", "Moisturizers", "Serums", "Sunscreen"],
            "Body Care": ["Body Lotion", "Body Scrub", "Body Oil"],
            "Self Care": ["Bath & Spa", "Aromatherapy", "Wellness"],
            "Hair Care": ["Shampoo", "Conditioner", "Hair Oil"],
        }

        for cat_name, subs in starter.items():
            category, created = Category.objects.get_or_create(name=cat_name)
            if created:
                self.stdout.write(self.style.SUCCESS(f"Created category: {cat_name}"))
            for sub_name in subs:
                sub, sub_created = SubCategory.objects.get_or_create(category=category, name=sub_name)
                if sub_created:
                    self.stdout.write(f"  Created subcategory: {sub_name}")

        self.stdout.write(self.style.SUCCESS("Seeding complete."))
