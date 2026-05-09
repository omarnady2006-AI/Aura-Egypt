"""
WSGI config for Aura Egypt project.
"""

import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'aura_egypt.settings')
application = get_wsgi_application()
