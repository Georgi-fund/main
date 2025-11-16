"""Add enhanced audit logging and approval workflows

Revision ID: 338865195c4f
Revises: dacb9bec969d
Create Date: 2025-11-16 04:58:18.580111

Adds:
- audit_log table for compliance and change tracking
- Journal entry approval workflow (status, approval fields)
- Enhanced AI agent history (status, result tracking)
"""

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '338865195c4f'
down_revision = 'dacb9bec969d'
branch_labels = None
depends_on = None


def upgrade():
    # Create audit_log table
    op.create_table(
        'audit_log',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('entity_type', sa.String(), nullable=False),
        sa.Column('entity_id', sa.Integer(), nullable=False),
        sa.Column('action', sa.String(), nullable=False),
        sa.Column('user_id', sa.String(), nullable=True),
        sa.Column('old_values', sa.JSON(), nullable=True),
        sa.Column('new_values', sa.JSON(), nullable=True),
        sa.Column('change_summary', sa.String(), nullable=True),
        sa.Column('ip_address', sa.String(), nullable=True),
        sa.Column('user_agent', sa.String(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_audit_log_created_at'), 'audit_log', ['created_at'], unique=False)
    op.create_index(op.f('ix_audit_log_entity_id'), 'audit_log', ['entity_id'], unique=False)
    op.create_index(op.f('ix_audit_log_entity_type'), 'audit_log', ['entity_type'], unique=False)
    op.create_index(op.f('ix_audit_log_user_id'), 'audit_log', ['user_id'], unique=False)

    # Add columns to ai_agent_history
    op.add_column('ai_agent_history', sa.Column('status', sa.String(), server_default='completed'))
    op.add_column('ai_agent_history', sa.Column('result', sa.JSON(), nullable=True))
    op.add_column('ai_agent_history', sa.Column('error_message', sa.String(), nullable=True))
    op.add_column('ai_agent_history', sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now()))

    # Create index on ai_agent_history
    op.create_index(op.f('ix_ai_agent_history_agent_name'), 'ai_agent_history', ['agent_name'], unique=False)

    # Add columns to journal_entries
    op.add_column('journal_entries', sa.Column('status', sa.String(), server_default='draft'))
    op.add_column('journal_entries', sa.Column('approved_by', sa.String(), nullable=True))
    op.add_column('journal_entries', sa.Column('approved_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('journal_entries', sa.Column('rejection_reason', sa.String(), nullable=True))
    op.add_column('journal_entries', sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now()))


def downgrade():
    # Drop audit_log table
    op.drop_table('audit_log')

    # Remove columns from journal_entries
    with op.batch_alter_table('journal_entries', schema=None) as batch_op:
        batch_op.drop_column('updated_at')
        batch_op.drop_column('rejection_reason')
        batch_op.drop_column('approved_at')
        batch_op.drop_column('approved_by')
        batch_op.drop_column('status')

    # Remove columns from ai_agent_history
    with op.batch_alter_table('ai_agent_history', schema=None) as batch_op:
        batch_op.drop_index(op.f('ix_ai_agent_history_agent_name'))
        batch_op.drop_column('updated_at')
        batch_op.drop_column('error_message')
        batch_op.drop_column('result')
        batch_op.drop_column('status')
