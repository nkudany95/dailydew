#!/bin/sh
set -e

echo "Waiting for database..."
python - <<'PYEOF'
import os
import time
import psycopg2

if os.environ.get("USE_SQLITE", "False") == "True":
    raise SystemExit(0)

host = os.environ.get("POSTGRES_HOST", "db")
port = os.environ.get("POSTGRES_PORT", "5432")
user = os.environ.get("POSTGRES_USER", "dailydew")
password = os.environ.get("POSTGRES_PASSWORD", "dailydew")
dbname = os.environ.get("POSTGRES_DB", "dailydew")

for attempt in range(30):
    try:
        conn = psycopg2.connect(host=host, port=port, user=user, password=password, dbname=dbname)
        conn.close()
        print("Database is ready.")
        break
    except psycopg2.OperationalError:
        print(f"DB not ready yet (attempt {attempt + 1}/30), retrying...")
        time.sleep(2)
else:
    raise SystemExit("Database never became ready.")
PYEOF

python manage.py migrate --noinput
python manage.py collectstatic --noinput

if [ -n "$DJANGO_SUPERUSER_USERNAME" ] && [ -n "$DJANGO_SUPERUSER_PASSWORD" ]; then
  python manage.py shell -c "
from django.contrib.auth import get_user_model
User = get_user_model()
username = '$DJANGO_SUPERUSER_USERNAME'
email = '$DJANGO_SUPERUSER_EMAIL'
password = '$DJANGO_SUPERUSER_PASSWORD'
if not User.objects.filter(username=username).exists():
    User.objects.create_superuser(username=username, email=email, password=password)
    print('Superuser created: ' + username)
else:
    print('Superuser already exists.')
"
fi

python manage.py seed_data

exec gunicorn dailydew.wsgi:application --bind 0.0.0.0:8000 --workers 3
