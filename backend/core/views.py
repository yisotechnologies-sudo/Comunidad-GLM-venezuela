from django.db import OperationalError, connection
from django.http import JsonResponse
from inertia import render as inertia_render


def health(request):
    try:
        with connection.cursor() as c:
            c.execute("SELECT 1")
            c.fetchone()
        return JsonResponse({"status": "ok", "db": "ok"})
    except OperationalError as e:
        return JsonResponse({"status": "error", "db": str(e)}, status=503)


def home(request):
    return inertia_render(
        request,
        "Home",
        {
            "title": "Comunidad IA Venezuela",
            "subtitle": "¡Bienvenido a la comunidad de IA en Venezuela!",
            "message": "¡Hola desde Django pasando datos por Inertia!",
            "features": [
                "Django + MySQL (base única)",
                "Inertia + Vue 3 + TypeScript",
                "Docker en Codespaces",
            ],
        },
    )
