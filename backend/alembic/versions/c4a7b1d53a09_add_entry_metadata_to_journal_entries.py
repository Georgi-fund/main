"""Add entry metadata columns to journal entries

Revision ID: c4a7b1d53a09
Revises: 9f8c3e2d1a5b
Create Date: 2025-11-16 19:45:00.000000
"""

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = 'c4a7b1d53a09'
down_revision = '9f8c3e2d1a5b'
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table('journal_entries') as batch_op:
        batch_op.add_column(sa.Column('entry_date', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False))
        batch_op.add_column(sa.Column('fund', sa.String(), nullable=True))
        batch_op.add_column(sa.Column('company', sa.String(), nullable=True))
        batch_op.add_column(sa.Column('reference', sa.String(), nullable=True))


def downgrade():
    with op.batch_alter_table('journal_entries') as batch_op:
        batch_op.drop_column('reference')
        batch_op.drop_column('company')
        batch_op.drop_column('fund')
        batch_op.drop_column('entry_date')
