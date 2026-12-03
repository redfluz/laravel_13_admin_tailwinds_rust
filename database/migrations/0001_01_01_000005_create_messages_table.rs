use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("messages", |table| {
            table.id();
            table.big_integer("sender_id");
            table.big_integer("receiver_id");
            table.big_integer("parent_id").nullable();
            table.text("message").nullable();
            table.string("attachment").nullable();
            table.string("attachment_type").nullable();
            table.string("original_name").nullable();
            table.boolean("is_read").default(false);
            table.timestamp("deleted_at").nullable();
            table.timestamps();
            table
                .foreign(["sender_id"])
                .references("users", ["id"])
                .cascade_on_delete();
            table
                .foreign(["receiver_id"])
                .references("users", ["id"])
                .cascade_on_delete();
            table
                .foreign(["parent_id"])
                .references("messages", ["id"])
                .null_on_delete();
        })
        .await?;

    tx.schema()
        .create("message_deletions", |table| {
            table.id();
            table.big_integer("message_id");
            table.big_integer("user_id");
            table.timestamps();
            table
                .foreign(["message_id"])
                .references("messages", ["id"])
                .cascade_on_delete();
            table
                .foreign(["user_id"])
                .references("users", ["id"])
                .cascade_on_delete();
            table.unique(["message_id", "user_id"]);
        })
        .await
}
