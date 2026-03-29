"""initial migration

Revision ID: 494a7441dae2
Revises: 
Create Date: 2026-03-28 13:54:50.329604

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '494a7441dae2'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # agents table
    op.create_table(
        'agents',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('name', sa.String(length=120), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('phone', sa.String(length=30), nullable=True),
        sa.Column('agency_name', sa.String(length=120), nullable=True),
        sa.Column('avatar_url', sa.Text(), nullable=True),
        sa.Column('hashed_password', sa.String(length=255), nullable=False),
        sa.Column('is_admin', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_agents_email'), 'agents', ['email'], unique=True)

    # properties table
    op.create_table(
        'properties',
        sa.Column('id', sa.UUID(), nullable=False),
        sa.Column('agent_id', sa.UUID(), nullable=True),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('price', sa.Numeric(precision=14, scale=2), nullable=False),
        sa.Column('suburb', sa.String(length=100), nullable=False),
        sa.Column('state', sa.String(length=3), nullable=False),
        sa.Column('postcode', sa.String(length=4), nullable=False),
        sa.Column('property_type', sa.String(length=30), nullable=False),
        sa.Column('bedrooms', sa.SmallInteger(), nullable=False),
        sa.Column('bathrooms', sa.SmallInteger(), nullable=False),
        sa.Column('car_spaces', sa.SmallInteger(), nullable=True),
        sa.Column('land_size_m2', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('internal_notes', sa.Text(), nullable=True),
        sa.Column('status', sa.String(length=20), nullable=False, server_default='active'),
        sa.Column('images', sa.ARRAY(sa.Text()), nullable=True),
        sa.Column('search_vector', sa.dialects.postgresql.TSVECTOR(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['agent_id'], ['agents.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )

    # Indexes
    op.create_index('idx_properties_price', 'properties', ['price'])
    op.create_index('idx_properties_suburb', 'properties', ['suburb'])
    op.create_index('idx_properties_type', 'properties', ['property_type'])
    op.create_index('idx_properties_beds_baths', 'properties', ['bedrooms', 'bathrooms'])
    op.create_index('idx_properties_status', 'properties', ['status'])
    op.create_index('idx_properties_agent_id', 'properties', ['agent_id'])
    op.create_index('idx_properties_search_vector', 'properties', ['search_vector'], postgresql_using='gin')
    op.create_index('idx_properties_created_at', 'properties', [sa.text('created_at DESC')])

    # Full-Text Search Trigger
    op.execute("""
        CREATE FUNCTION properties_tsvector_trigger() RETURNS trigger AS $$
        begin
          new.search_vector :=
            to_tsvector('english', coalesce(new.title, '') || ' ' || coalesce(new.description, '') || ' ' || coalesce(new.suburb, ''));
          return new;
        end
        $$ LANGUAGE plpgsql;
    """)
    op.execute("""
        CREATE TRIGGER tsvectorupdate BEFORE INSERT OR UPDATE
        ON properties FOR EACH ROW EXECUTE FUNCTION properties_tsvector_trigger();
    """)


def downgrade() -> None:
    op.execute("DROP TRIGGER IF EXISTS tsvectorupdate ON properties")
    op.execute("DROP FUNCTION IF EXISTS properties_tsvector_trigger")
    op.drop_table('properties')
    op.drop_table('agents')

