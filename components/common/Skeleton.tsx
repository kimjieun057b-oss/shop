interface SkeletonProps {
    className : string
}

export default function Skeleton ({className} : SkeletonProps) {
    return (
        <section
            className={`${className} my-3 mx-0 rounded-md bg-gray-100 animate-pulse flex flex-col justify-between p-6`}>
        </section>
    )
}