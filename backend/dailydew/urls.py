from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from shop.views import MediaServeView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/admin/", include("shop.admin_urls")),
    path("api/", include("shop.urls")),
    re_path(r"^media/(?P<path>.*)$", MediaServeView.as_view(), name="media-serve"),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

admin.site.site_header = "Daily Dew Admin"
admin.site.site_title = "Daily Dew Admin Portal"
admin.site.index_title = "Manage your store"
