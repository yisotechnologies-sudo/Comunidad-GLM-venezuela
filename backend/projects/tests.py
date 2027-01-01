import pytest
from django.contrib.auth import get_user_model
from django.db import IntegrityError

from projects.models import ModerationEvent, Project

User = get_user_model()


def _make_user(username="alice", github_id=1):
    return User.objects.create_user(username=username, github_id=github_id)


def _make_project(user, slug="p1", **kwargs):
    defaults = dict(
        title="Test Project",
        description="Una descripción válida de al menos diez caracteres.",
        repo_url="https://github.com/example/repo",
        ai_model="gpt-4o",
    )
    defaults.update(kwargs)
    return Project.objects.create(user=user, slug=slug, **defaults)


@pytest.mark.django_db
def test_invalid_status_rejected():
    u = _make_user()
    with pytest.raises(IntegrityError):
        _make_project(u, slug="p_bad_status", status="invalid_status")


@pytest.mark.django_db
def test_moderation_event_created():
    u = _make_user("alice", 1)
    admin = _make_user("admin", 2)
    p = _make_project(u)

    ModerationEvent.objects.create(
        project=p,
        actor=admin,
        version=1,
        action="approve",
        reason="ok",
    )

    assert p.moderation_events.count() == 1
    assert p.moderation_events.first().action == "approve"


@pytest.mark.django_db
def test_moderation_events_reverse_accessor():
    u = _make_user("alice", 1)
    admin = _make_user("admin", 2)
    p = _make_project(u)

    ModerationEvent.objects.create(project=p, actor=admin, version=1, action="approve")
    ModerationEvent.objects.create(project=p, actor=admin, version=1, action="reject", reason="repo deleted")

    assert p.moderation_events.count() == 2


@pytest.mark.django_db
def test_duplicate_vote_rejected():
    from projects.models import ProjectVote

    u1 = _make_user("alice", 1)
    u2 = _make_user("bob", 2)
    p = _make_project(u1)

    ProjectVote.objects.create(project=p, user=u2)

    with pytest.raises(IntegrityError):
        ProjectVote.objects.create(project=p, user=u2)


@pytest.mark.django_db
def test_reverse_accessors_projectvote():
    from projects.models import ProjectVote

    u1 = _make_user("alice", 1)
    u2 = _make_user("bob", 2)
    p = _make_project(u1)

    ProjectVote.objects.create(project=p, user=u2)

    assert p.votes.count() == 1
    assert u2.project_votes.count() == 1
