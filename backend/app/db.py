import os
from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, DateTime, JSON, Text, text
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime, timezone

URL = os.getenv("DATABASE_URL", "sqlite:///./rahal.db")
engine = create_engine(URL, connect_args={"check_same_thread": False} if URL.startswith("sqlite") else {})
Session = sessionmaker(engine, autoflush=False, expire_on_commit=False)
Base = declarative_base()
now = lambda: datetime.now(timezone.utc)


class City(Base):
    __tablename__ = "cities"
    id = Column(String(32), primary_key=True)
    name = Column(String(80)); arabic = Column(String(80)); region = Column(String(120))
    lat = Column(Float); lon = Column(Float)
    data = Column(JSON)  # full city document: radar nodes, streets, pass, serenity scores


class Content(Base):  # seeded catalogue: targa, member, team, feed, report, citydb, tips, pins, i18n
    __tablename__ = "content"
    pk = Column(Integer, primary_key=True)
    kind = Column(String(24), index=True); key = Column(String(64), index=True); city = Column(String(32), index=True)
    hidden = Column(Boolean, default=False); data = Column(JSON)


class Report(Base):  # street reports submitted by travellers, moderated by admins
    __tablename__ = "reports"
    id = Column(Integer, primary_key=True)
    city = Column(String(32), index=True); level = Column(String(10)); location = Column(String(120)); note = Column(Text)
    sid = Column(String(64)); status = Column(String(10), default="pending", index=True); created = Column(DateTime(timezone=True), default=now)


class Event(Base):  # anonymous usage analytics
    __tablename__ = "events"
    id = Column(Integer, primary_key=True)
    sid = Column(String(64), index=True); type = Column(String(24), index=True); value = Column(String(80))
    ts = Column(DateTime(timezone=True), default=now, index=True)


class Profile(Base):
    __tablename__ = "profiles"
    sid = Column(String(64), primary_key=True); data = Column(JSON); updated = Column(DateTime(timezone=True), default=now)


class Device(Base):  # Expo push tokens
    __tablename__ = "devices"
    token = Column(String(120), primary_key=True); sid = Column(String(64)); city = Column(String(32), index=True); created = Column(DateTime(timezone=True), default=now)


class KV(Base):  # small documents, e.g. shared admin moderation state
    __tablename__ = "kv"
    key = Column(String(40), primary_key=True); data = Column(JSON)


class Snapshot(Base):  # history of computed serenity indexes
    __tablename__ = "snapshots"
    id = Column(Integer, primary_key=True); city = Column(String(32), index=True); score = Column(Float); data = Column(JSON); ts = Column(DateTime(timezone=True), default=now, index=True)


def init_db():
    if engine.dialect.name == "postgresql":  # PostGIS powers /api/cities/nearby
        with engine.begin() as c:
            c.execute(text("CREATE EXTENSION IF NOT EXISTS postgis"))
    Base.metadata.create_all(engine)
