import {
  DeleteResult,
  FilterQuery,
  ProjectionType,
  QueryOptions,
  UpdateQuery,
  UpdateResult,
} from 'mongoose';
import {
  BaseRepository,
  RepositoryDocument,
} from '../repositories/base.repository';

export abstract class BaseService<TEntity> {
  protected constructor(
    protected readonly repository: BaseRepository<TEntity>,
  ) {}

  protected createRecord(
    data: Partial<TEntity>,
  ): Promise<RepositoryDocument<TEntity>> {
    return this.repository.create(data);
  }

  protected findRecordById(
    id: string,
  ): Promise<RepositoryDocument<TEntity> | null> {
    return this.repository.findById({ id });
  }

  protected findRecord({
    filter,
    projection,
    options,
  }: {
    filter?: FilterQuery<TEntity>;
    projection?: ProjectionType<TEntity>;
    options?: QueryOptions<TEntity> & { lean?: false };
  }): Promise<RepositoryDocument<TEntity>[]> {
    return this.repository.find({ filter, projection, options });
  }

  protected updateRecords({
    filter,
    update,
  }: {
    filter: FilterQuery<TEntity>;
    update: UpdateQuery<TEntity>;
  }): Promise<UpdateResult> {
    return this.repository.updateMany({ filter, update });
  }

  protected deleteRecords({
    filter,
  }: {
    filter: FilterQuery<TEntity>;
  }): Promise<DeleteResult> {
    return this.repository.deleteMany({ filter });
  }
}
