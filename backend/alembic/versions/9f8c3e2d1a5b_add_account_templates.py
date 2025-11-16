"""Add account templates table

Revision ID: 9f8c3e2d1a5b
Revises: 338865195c4f
Create Date: 2025-11-16 05:00:00.000000

Adds:
- account_templates table for predefined chart of accounts setups
- Supports multiple templates (Basic, LLC, Corporation, Fund, Service, Product)
- Each template contains list of accounts with types and descriptions
"""

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '9f8c3e2d1a5b'
down_revision = '338865195c4f'
branch_labels = None
depends_on = None


def upgrade():
    # Create account_templates table
    op.create_table(
        'account_templates',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('description', sa.String(), nullable=True),
        sa.Column('category', sa.String(), nullable=True),
        sa.Column('accounts', sa.JSON(), nullable=False),
        sa.Column('is_active', sa.Boolean(), server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_account_templates_name'), 'account_templates', ['name'], unique=True)
    op.create_index(op.f('ix_account_templates_is_active'), 'account_templates', ['is_active'], unique=False)


def downgrade():
    # Drop account_templates table
    op.drop_index(op.f('ix_account_templates_is_active'), table_name='account_templates')
    op.drop_index(op.f('ix_account_templates_name'), table_name='account_templates')
    op.drop_table('account_templates')
