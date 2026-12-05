import {
  DeleteResult,
  FilterQuery,
  Model,
  MongooseUpdateQueryOptions,
  ProjectionType,
  QueryOptions,
  Types,
  UpdateQuery,
  UpdateResult,
  UpdateWithAggregationPipeline,
} from 'mongoose';

export type RepositoryDocument<TEntity> = InstanceType<Model<TEntity>>;

export abstract class BaseRepository<TEntity> {
  protected constructor(protected readonly model: Model<TEntity>) {}

  async create(data: Partial<TEntity>): Promise<RepositoryDocument<TEntity>> {
    const document = new this.model(data);
    await document.save();
    return document;
  }

  findOne({
    filter = {},
    projection,
    options,
  }: {
    filter?: FilterQuery<TEntity>;
    projection?: ProjectionType<TEntity>;
    options?: QueryOptions<TEntity> & { lean?: false };
  }): Promise<RepositoryDocument<TEntity> | null> {
    return this.model.findOne(filter, projection, options).exec();
  }

  findById({
    id,
    projection,
    options,
  }: {
    id: string | Types.ObjectId;
    projection?: ProjectionType<TEntity>;
    options?: QueryOptions<TEntity> & { lean?: false };
  }): Promise<RepositoryDocument<TEntity> | null> {
    if (!Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }

    return this.model.findById(id, projection, options).exec();
  }

  updateOne({
    filter,
    update,
    options,
  }: {
    filter: FilterQuery<TEntity>;
    update: UpdateQuery<TEntity>;
    options?: MongooseUpdateQueryOptions<TEntity>;
  }): Promise<UpdateResult> {
    return this.model.updateOne(filter, update, options);
  }

  updateMany({
    filter,
    update,
    options,
  }: {
    filter: FilterQuery<TEntity>;
    update: UpdateQuery<TEntity>;
    options?: MongooseUpdateQueryOptions<TEntity>;
  }): Promise<UpdateResult> {
    return this.model.updateMany(filter, update, options);
  }

  deleteOne({
    filter,
  }: {
    filter: FilterQuery<TEntity>;
  }): Promise<DeleteResult> {
    return this.model.deleteOne(filter);
  }

  deleteMany({
    filter,
  }: {
    filter: FilterQuery<TEntity>;
  }): Promise<DeleteResult> {
    return this.model.deleteMany(filter);
  }

  findOneAndUpdate({
    filter,
    update,
    options = { new: true },
  }: {
    filter: FilterQuery<TEntity>;
    update: UpdateQuery<TEntity> | UpdateWithAggregationPipeline;
    options?: QueryOptions<TEntity> & { lean?: false };
  }): Promise<RepositoryDocument<TEntity> | null> {
    return this.model.findOneAndUpdate(filter, update, options).exec();
  }

  findOneAndDelete({
    filter,
    options,
  }: {
    filter: FilterQuery<TEntity>;
    options?: QueryOptions<TEntity> & { lean?: false };
  }): Promise<RepositoryDocument<TEntity> | null> {
    return this.model.findOneAndDelete(filter, options).exec();
  }

  find({
    filter = {},
    projection,
    options,
  }: {
    filter?: FilterQuery<TEntity>;
    projection?: ProjectionType<TEntity>;
    options?: QueryOptions<TEntity> & { lean?: false };
  }): Promise<RepositoryDocument<TEntity>[]> {
    return this.model.find(filter, projection, options).exec();
  }

  async paginate({
    filter = {},
    projection,
    options,
    page = 1,
    limit = 10,
  }: {
    filter?: FilterQuery<TEntity>;
    projection?: ProjectionType<TEntity>;
    options?: QueryOptions<TEntity> & { lean?: false };
    page?: number;
    limit?: number;
  }): Promise<{
    data: RepositoryDocument<TEntity>[];
    limit: number;
    currentPage: number;
    totalPages: number;
    totalItems: number;
  }> {
    const safePage = Math.max(1, Math.floor(page));
    const safeLimit = Math.max(1, Math.floor(limit));
    const data = await this.model
      .find(filter, projection, options)
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .exec();
    const totalItems = await this.model.countDocuments(filter).exec();

    return {
      data,
      limit: safeLimit,
      currentPage: safePage,
      totalPages: Math.ceil(totalItems / safeLimit),
      totalItems,
    };
  }
}
