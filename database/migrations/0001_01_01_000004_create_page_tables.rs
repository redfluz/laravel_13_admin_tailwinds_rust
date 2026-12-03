use laravel::db::AnyTransaction;

                                                                                               
   
                                                                                              
                                                                                                    
                                                                                                    
                                                             
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("pages", |table| {
            table.id();
            table.string("name");
                                                                                  
            table.string("route_path").unique();
            table.string("icon").default("layout-list");
            table.integer("order").default(0);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("page_permissions", |table| {
            table.id();
            table.big_integer("role_id");
            table.big_integer("page_id");
            table.boolean("can_read").default(false);
            table.boolean("can_add").default(false);
            table.boolean("can_update").default(false);
            table.boolean("can_remove").default(false);
            table
                .foreign(["role_id"])
                .references("roles", ["id"])
                .cascade_on_delete();
            table
                .foreign(["page_id"])
                .references("pages", ["id"])
                .cascade_on_delete();
            table.unique(["role_id", "page_id"]);
            table.timestamps();
        })
        .await
}
