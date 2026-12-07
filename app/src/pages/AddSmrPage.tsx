import { useEffect, type SubmitEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { proxyMediaUrl } from '../api/mediaUrl';
import Layout from '../components/layout/Layout';
import SmrMediaUpload from '../components/smr/SmrMediaUpload';
import { createSmrDraft, fetchSmrDraft, publishSmr } from '../features/smr/smrThunks';
import { useAppDispatch, useAppSelector } from '../store';

export default function AddSmrPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authenticated = useAppSelector((state) => state.auth.status === 'authenticated');
  const { draft, requests } = useAppSelector((state) => state.smrs);
  const loadStatus = requests[fetchSmrDraft.typePrefix]?.status;
  const createStatus = requests[createSmrDraft.typePrefix]?.status;
  const publishStatus = requests[publishSmr.typePrefix]?.status;
  const saving = createStatus === 'pending' || publishStatus === 'pending';

  useEffect(() => {
    if (!authenticated) return;
    const pending = dispatch(fetchSmrDraft());
    return () => pending.abort();
  }, [authenticated, dispatch]);

  if (!authenticated) return <Navigate to="/login" replace />;

  function handleCreate(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    const image = form.get('image');
    const video = form.get('video');
    void dispatch(createSmrDraft({
      name: String(form.get('name')).trim(),
      ...(image instanceof File && image.name ? { image } : {}),
      ...(video instanceof File && video.name ? { video } : {}),
    }));
  }

  async function handlePublish(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    const result = await dispatch(publishSmr({
      description: String(form.get('description')).trim(),
      thermal_power: Number(form.get('thermal_power')),
      electrical_power: Number(form.get('electrical_power')),
    }));
    if (publishSmr.fulfilled.match(result)) {
      navigate(`/smr/${result.payload.id}`, { replace: true });
    }
  }

  const image = proxyMediaUrl(draft?.image_url);
  const video = proxyMediaUrl(draft?.video_url);

  return (
    <Layout>
      <article className="adding-block">
        <div className="container">
          <h2 className="page-title">{draft ? 'ПУБЛИКАЦИЯ' : 'ЧЕРНОВИК'}</h2>
          {loadStatus === 'rejected' ? (
            <div className="fields-sections">
              <p role="alert">Не удалось загрузить черновик.</p>
              <button type="button" className="action-btn" onClick={() => void dispatch(fetchSmrDraft())}>
                Повторить
              </button>
            </div>
          ) : loadStatus !== 'fulfilled' ? (
            <p role="status">Загрузка черновика…</p>
          ) : draft ? (
            <form key={draft.id} className="fields-sections" onSubmit={handlePublish} aria-busy={saving}>
              <div className="field-section">
                <h3>Заголовки</h3>
                <p>Название: {draft.name}</p>
                {image && <img className="draft-media" src={image} alt={draft.name} />}
                {video && <video className="draft-media" src={video} controls playsInline preload="metadata" />}
              </div>
              <div className="field-section">
                <label className="field">
                  <span>Описание</span>
                  <input name="description" defaultValue={draft.description ?? ''} maxLength={500} pattern=".*\S.*" required disabled={saving} />
                </label>
              </div>
              <div className="field-section">
                <h3>Поля по теме</h3>
                <label className="field">
                  <span>Тепловая мощность, МВт</span>
                  <input type="number" name="thermal_power" defaultValue={draft.thermal_power ?? ''} required disabled={saving} />
                </label>
                <label className="field">
                  <span>Электрическая мощность, МВт</span>
                  <input type="number" name="electrical_power" defaultValue={draft.electrical_power ?? ''} required disabled={saving} />
                </label>
              </div>
              {publishStatus === 'rejected' && <p role="alert">Не удалось опубликовать черновик.</p>}
              <button type="submit" className="action-btn" disabled={saving}>
                {saving ? 'Публикация…' : 'Опубликовать'}
              </button>
            </form>
          ) : (
            <form className="fields-sections" onSubmit={handleCreate} aria-busy={saving}>
              <div className="field-section">
                <h3>Данные реактора</h3>
                <label className="field">
                  <span>Название</span>
                  <input name="name" maxLength={100} pattern=".*\S.*" required disabled={saving} />
                </label>
              </div>
              <div className="field-section">
                <h3>Медиа</h3>
                <SmrMediaUpload kind="image" disabled={saving} />
                <SmrMediaUpload kind="video" disabled={saving} />
              </div>
              {createStatus === 'rejected' && <p role="alert">Не удалось сохранить черновик.</p>}
              <button type="submit" className="action-btn" disabled={saving}>
                {saving ? 'Сохранение…' : 'Далее'}
              </button>
            </form>
          )}
        </div>
      </article>
    </Layout>
  );
}
