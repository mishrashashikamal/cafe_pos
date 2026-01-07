import { useLoading } from '../hooks/useLoading'

const withPageLoading = (WrappedComponent, loadingKey, SkeletonComponent) => {
    const WithPageLoadingComponent = (props) => {
        const { isLoading } = useLoading(loadingKey)

        if (isLoading && SkeletonComponent) {
            return <SkeletonComponent />
        }

        return <WrappedComponent {...props} />
    }

    WithPageLoadingComponent.displayName = `withPageLoading(${WrappedComponent.displayName || WrappedComponent.name})`

    return WithPageLoadingComponent
}

export default withPageLoading
