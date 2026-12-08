from alembic import context
from sqlalchemy import engine_from_config, pool

from app.config import settings
from app.database.base import Base
from app.models.alert import Alert
from app.models.anomaly_feature import AnomalyFeature
from app.models.anomaly_result import AnomalyResult
from app.models.incident import Incident
from app.models.log import Log
from app.models.log_entry import LogEntry
from app.models.pcap import PCAP
from app.models.threat_indicator import ThreatIndicator
from app.models.user import User

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

config.set_main_option(
    "sqlalchemy.url",
    settings.database_url.replace("%", "%%"),
)

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    url = settings.database_url

    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
